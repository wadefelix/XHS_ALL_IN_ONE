# ==============================================================================
# Spider_XHS Multi-Stage Dockerfile
# ==============================================================================
# Stage 1: Build the frontend (React + Vite)
# Stage 2: Build the Python application with pre-built frontend assets
#
# Usage:
#   docker build -t spider-xhs .
#   docker run -p 8000:8000 -v ./data:/app/data -v ./config:/app/config spider-xhs
# ==============================================================================

# ---------------------------------------------------------------------------
# Stage 1: Frontend build
# ---------------------------------------------------------------------------
FROM registry.home.renwei.net:5000/node:26.3.0-slim AS frontend-build

WORKDIR /app/frontend

# Install dependencies first (layer caching)
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm ci --no-audit --no-fund 2>/dev/null || npm install --no-audit --no-fund

# Copy source and build
COPY frontend/ ./
RUN npm run build

# ---------------------------------------------------------------------------
# Stage 2: Frontend server
# ---------------------------------------------------------------------------
FROM registry.home.renwei.net:5000/nginx:1.31.8

RUN echo 'proxy_set_header Host $host;\n\
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n\
proxy_set_header X-Forwarded-Proto $scheme;\n\
proxy_http_version 1.1;\n\
proxy_set_header Connection "";\n\
proxy_buffering off;\n\
proxy_read_timeout 3600s;\n\
proxy_send_timeout 3600s;\n\
proxy_buffer_size 1024k;\n\
proxy_buffers 16 1024k;\n\
proxy_busy_buffers_size 2048k;\n\
proxy_temp_file_write_size 2048k;' > /etc/nginx/proxy.conf && \
    mkdir -p /etc/nginx/templates/ && \
    echo 'server {\n\
    listen       80 default_server;\n\
    server_name  _;\n\
    root         /usr/share/nginx/html;\n\
    location / {\n\
            index index.html index.htm;\n\
            if (!-e $request_filename) {\n\
              rewrite ^/(.*) /index.html last;\n\
              break;\n\
            }\n\
    }\n\
    location ~ ^/api {\n\
        proxy_pass http://${API_UPSTREAM}:8000;\n\
        include proxy.conf;\n\
    }\n\
}' > /etc/nginx/templates/default.conf.template

# Copy pre-built frontend from Stage 1
COPY --from=frontend-build /app/frontend/dist /usr/share/nginx/html/

ENV API_UPSTREAM=127.0.0.1

EXPOSE 80
