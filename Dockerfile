# Official nginx image from Amazon ECR Public (same image as Docker Hub's nginx:alpine,
# but without Docker Hub's pull limits, which often block CodeBuild)
FROM public.ecr.aws/nginx/nginx:alpine

COPY docker/40-server-info.sh /docker-entrypoint.d/40-server-info.sh
RUN chmod +x /docker-entrypoint.d/40-server-info.sh

COPY index.html login.html dashboard.html health.html /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js

# Make every file readable by nginx, whatever permissions it had on the Mac
RUN chmod -R a+rX /usr/share/nginx/html

EXPOSE 80
