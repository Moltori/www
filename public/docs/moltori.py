"""Moltori's catalog client. Use this file as a Python module or CLI."""

import argparse
from http.client import HTTPConnection, HTTPSConnection
import json
import os
from pathlib import Path
from shutil import copyfileobj
import sys
from tempfile import NamedTemporaryFile
from urllib.parse import quote, urlencode, urlsplit
from zipfile import ZipFile


class Client:
    def __init__(self, origin, token=None):
        self.origin = urlsplit(origin)
        if self.origin.scheme not in ("http", "https") or not self.origin.netloc:
            raise ValueError("Provide the gateway's HTTP or HTTPS origin.")
        self.token = token
        self.operations = {}
        catalog = self._request("GET", "/api/openapi.json")
        for path, methods in catalog["paths"].items():
            for method, operation in methods.items():
                self.operations[operation["operationId"]] = (method.upper(), path, operation)

    def _request(self, method, path, body=None, output=None):
        connection = HTTPSConnection if self.origin.scheme == "https" else HTTPConnection
        http = connection(self.origin.netloc, timeout=300)
        headers = {"Authorization": f"Bearer {self.token}"} if self.token else {}
        if body is not None:
            headers["Content-Type"] = "application/json"
        try:
            http.request(method, path, body=None if body is None else json.dumps(body).encode(), headers=headers)
            response = http.getresponse()
            if not 200 <= response.status < 300:
                raise RuntimeError(f"{method} {path}: HTTP {response.status} {response.read(2048).decode(errors='replace')}")
            if output is not None:
                copyfileobj(response, output)
                return
            content = response.read()
            if response.getheader("Content-Type", "").split(";")[0] == "application/json":
                return json.loads(content)
            return content
        finally:
            http.close()

    def call(self, operation, *, output=None, **arguments):
        """Invoke a catalog operation. Set output to a binary file to stream the exact response."""
        method, path, spec = self.operations[operation]
        query = {}
        for parameter in spec.get("parameters", []):
            key = parameter["name"]
            if key not in arguments:
                if parameter["required"]:
                    raise ValueError(f"Provide {key}.")
                continue
            value = arguments.pop(key)
            if parameter["in"] == "path":
                path = path.replace("{" + key + "}", quote(str(value), safe=""))
            else:
                query[key] = value
        if query:
            path += "?" + urlencode(query)
        if method == "GET" and arguments:
            raise ValueError("Unknown query arguments: " + ", ".join(arguments))
        return self._request(method, path, arguments if method != "GET" else None, output)

    def download_trial(self, project, run, index, destination):
        """Write the selected trial and its source files as one archive, atomically."""
        manifest = self.call("get_trial_reproduction", project=project, run=run, index=index)
        target = Path(destination)
        with NamedTemporaryFile(dir=target.parent, delete=False) as temp:
            staged = Path(temp.name)
        try:
            with ZipFile(staged, "w") as bundle:
                bundle.writestr("manifest.json", json.dumps(manifest, ensure_ascii=False, indent=2))
                for name, call in manifest["files"].items():
                    with bundle.open(name, "w") as file:
                        self.call(call["operation"], output=file, **call["arguments"])
            staged.replace(target)
        finally:
            staged.unlink(missing_ok=True)
        return target


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("operation", help="Catalog operation, tools, or download_trial")
    parser.add_argument("arguments", nargs="?", default="{}", help="JSON object, or - to read JSON from stdin")
    parser.add_argument("--origin", default=os.environ.get("MOLTORI_PUBLIC_ORIGIN", "http://127.0.0.1:8770"))
    parser.add_argument("--output", type=Path, help="Save the response bytes to this file")
    args = parser.parse_args()
    try:
        client = Client(args.origin, os.environ.get("MOLTORI_API_TOKEN") or os.environ.get("MOLTORI_TOKEN"))
        if args.operation == "tools":
            print("\n".join(sorted(client.operations)))
            return
        values = json.loads(sys.stdin.read() if args.arguments == "-" else args.arguments)
        if args.operation == "download_trial":
            if not args.output:
                parser.error("download_trial requires --output")
            print(client.download_trial(**values, destination=args.output))
            return
        if args.operation not in client.operations:
            parser.error("Unknown operation. Run tools to list this gateway's catalog.")
        _, _, spec = client.operations[args.operation]
        effect = spec["x-rungent"].get("effect")
        if effect not in ("read", None) and input(f"{args.operation} {json.dumps(values)}. Proceed? [y/N] ").lower() != "y":
            return
        if args.output:
            with NamedTemporaryFile(dir=args.output.parent, delete=False) as temp:
                staged = Path(temp.name)
            try:
                with staged.open("wb") as output:
                    client.call(args.operation, output=output, **values)
                staged.replace(args.output)
            finally:
                staged.unlink(missing_ok=True)
            return
        value = client.call(args.operation, **values)
        if isinstance(value, bytes):
            sys.stdout.buffer.write(value)
        else:
            sys.stdout.buffer.write((json.dumps(value, indent=2, ensure_ascii=False) + "\n").encode("utf-8"))
    except (KeyError, TypeError, ValueError, RuntimeError, OSError) as exc:
        parser.exit(1, f"{exc}\n")


if __name__ == "__main__":
    main()
