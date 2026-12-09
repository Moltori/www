"""Serve one adapter/checkpoint over a browser WebSocket or a private HTTP /infer endpoint."""
import argparse
import asyncio
import hashlib
from pathlib import Path
import runpy
import sys

from aiohttp import web

cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument("adapter")
cli.add_argument("checkpoint")
cli.add_argument("origin", nargs="?", help="Allowed workbench origin in browser mode")
cli.add_argument("port", nargs="?", type=int, default=8769, help="Browser WebSocket port")
cli.add_argument("--http-port", type=int, help="Listen on loopback for private HTTP inference")
args = cli.parse_args()
if bool(args.origin) == (args.http_port is not None):
    cli.error("Supply the workbench origin for browser mode or --http-port PORT for hosted mode.")

with open(args.checkpoint, "rb") as stream:
    digest = hashlib.file_digest(stream, "sha256").hexdigest()
sys.path.insert(0, str(Path(args.adapter).resolve().parent))
adapter = runpy.run_path(args.adapter)
predict = adapter["load_policy"](args.checkpoint)
actuators = list(adapter["ACTUATORS"])


async def infer(observation, memory):
    if observation["schema"] != adapter["INTERFACE"] or observation.get("actuators", observation.get("joints")) != actuators:
        raise ValueError("The observation interface or actuator order differs from this adapter.")
    result = await asyncio.to_thread(predict, observation, memory)
    return {**result, "schema": observation["schema"], "checkpoint": digest}


async def hosted(request):
    if "Origin" in request.headers:
        raise web.HTTPForbidden(text="Expected a private policy client.")
    try:
        body = await request.json()
        if "schema" in body:
            observation, memory = body, None
        else:
            observation, memory = body["observation"], body["memory"]
        result = await infer(observation, memory)
        return web.json_response({**result, "memory_protocol": "moltori.policy-memory.v1"})
    except web.HTTPException:
        raise
    except Exception as exc:
        return web.json_response({"error": str(exc)}, status=400)


async def connect(request):
    if request.headers.get("Origin") != args.origin:
        raise web.HTTPForbidden(text="The workbench origin does not match.")
    if request.method == "OPTIONS":
        return web.Response(status=204, headers={"Access-Control-Allow-Origin": args.origin,
                            "Access-Control-Allow-Methods": "GET", "Access-Control-Allow-Private-Network": "true"})
    socket = web.WebSocketResponse(max_msg_size=8 * 1024 * 1024)
    await socket.prepare(request)
    await socket.send_json({"op": "hello", "checkpoint": digest, "interface": adapter["INTERFACE"],
                            "actuators": actuators})
    async for message in socket:
        if message.type != web.WSMsgType.TEXT:
            break
        job = message.json()
        try:
            reply = await infer(job["observation"], job.get("memory"))
        except Exception as exc:
            reply = {"error": str(exc)}
        await socket.send_json({"id": job["id"], "result": reply})
    return socket


app = web.Application(client_max_size=8 * 1024 * 1024 + 65536)
if args.http_port is None:
    app.router.add_get("/", connect)
    app.router.add_options("/", connect)
else:
    app.router.add_post("/infer", hosted)
web.run_app(app, host="127.0.0.1", port=args.http_port if args.http_port is not None else args.port)
