ARG BASE_IMAGE=python:3.12-slim
FROM ${BASE_IMAGE}
RUN python -m pip install --no-cache-dir aiohttp==3.14.5
COPY local_policy.py /opt/motionfoundry/local_policy.py
WORKDIR /policy
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
USER 10001:10001
ENTRYPOINT ["python", "/opt/motionfoundry/local_policy.py"]
CMD ["adapter.py", "weights.bin", "--http-port", "8772"]
