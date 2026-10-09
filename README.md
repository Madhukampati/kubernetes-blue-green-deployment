# Northquay Cargo: sample site for AWS deployment practice

A small static website for a made-up shipping company. No build step and no database.

| Page | What it is |
|---|---|
| `index.html` | Home page |
| `login.html` | Sign-in page |
| `dashboard.html` | "My cargo" page, shown only after sign-in |
| `health.html` | Returns "OK"; use it as the load balancer health check path |

## Demo sign-in

- Email: `admin@northquay.example`
- Password: `Practice@123`

The check happens in the browser (`js/app.js`). It demonstrates a sign-in flow; it is not real
security. Do not put real data behind it.

## See it on your Mac

Double-click `index.html`, or run a local server:

```bash
cd ~/Desktop/sample-wepage
python3 -m http.server 8080
```

Then open http://localhost:8080

## Deploy 1: nginx on an EC2 instance

From your Mac, copy the folder to the server:

```bash
scp -i ~/Downloads/Mykeypair.pem -r ~/Desktop/sample-wepage ec2-user@<public-ip>:~/
```

On the server (Amazon Linux; nginx serves from `/usr/share/nginx/html`):

```bash
sudo cp -r ~/sample-wepage/{index.html,login.html,dashboard.html,health.html,css,js} /usr/share/nginx/html/
echo "{\"hostname\":\"$(hostname)\",\"started\":\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"}" | sudo tee /usr/share/nginx/html/server-info.json
sudo systemctl restart nginx
```

On Ubuntu, use `ubuntu@<public-ip>` and copy to `/var/www/html/` instead.

Open `http://<public-ip>` (the security group must allow port 80).

## Deploy 2: Docker image to ECR, run on ECS

Build and test on your Mac:

```bash
cd ~/Desktop/sample-wepage
docker build --platform linux/amd64 -t sample-wepage .
docker run --rm -p 8080:80 sample-wepage
```

Open http://localhost:8080. The "Deployment check" panel now shows the container's name.

Push to ECR (create a repository named `sample-wepage` first, then use the account ID and
region shown under "View push commands"):

```bash
aws ecr get-login-password --region <region> | docker login --username AWS --password-stdin <account-id>.dkr.ecr.<region>.amazonaws.com
docker tag sample-wepage:latest <account-id>.dkr.ecr.<region>.amazonaws.com/sample-wepage:latest
docker push <account-id>.dkr.ecr.<region>.amazonaws.com/sample-wepage:latest
```

In the ECS task definition: Linux/X86_64, container port 80, image URI as pushed above.
For a load balancer target group, set the health check path to `/health.html`.

With two tasks behind a load balancer, refresh the home page: "Served by" switches between
the two task host names.
