# EKS Deployment Standards

When deploying to Amazon EKS:

- Always set resource requests and limits on containers
- Always configure liveness and readiness probes
- Use the existing cluster `eksworkshop-eksctl` in the current AWS region
- Use Kubernetes Ingress with ALB annotations for external access following https://docs.aws.amazon.com/eks/latest/userguide/auto-configure-alb.html
- Apply labels `app.kubernetes.io/name` and `app.kubernetes.io/component` to all resources
- Use namespaces to isolate workloads
- Follow the principle of least privilege for RBAC and service accounts
