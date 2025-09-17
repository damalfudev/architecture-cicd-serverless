# AWS CDK SAM CI/CD Pipeline

CDK TypeScript project that deploys a complete CI/CD pipeline for AWS SAM applications. Automatically builds and deploys your SAM infrastructure from GitHub using CodePipeline, CodeBuild, and CloudFormation.

## Prerequisites

**Software:**
```bash
npm install -g aws-cdk
aws configure
```

**AWS Setup:**
- AWS Account with permissions
- CodeStar Connection to GitHub
- SAM application repository on GitHub

## Quick Start

```bash
# 1. Clone and install
git clone <your-repo-url>
cd crud-project
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your project name

# 3. Bootstrap CDK (first time only)
cdk bootstrap
```

## Deployment

**Get your GitHub Connection ARN:**
```bash
aws codeconnections list-connections --region us-east-1
```

**Deploy CI/CD Pipeline:**
```bash
npx cdk deploy \
  --parameters GithubConnectionArn=arn:aws:codeconnections:us-east-1:123456789012:connection/your-connection-id \
  --parameters GithubOwner=your-github-username \
  --parameters GithubRepo=your-sam-repo-name \
  --parameters GithubBranch=main
```

## What Gets Deployed

**CI/CD Pipeline Components:**
- **Source Stage**: Connects to your GitHub SAM repository
- **Build Stage**: Runs `sam build` and `sam package` 
- **Deploy Stage**: Deploys SAM application via CloudFormation

**Pipeline Triggers:**
- Automatically triggers on code push to specified branch
- Builds and deploys your SAM application
- Creates/updates your serverless infrastructure

## Monitor Pipeline

**Check pipeline status:**
```bash
# View pipeline executions
aws codepipeline list-pipeline-executions --pipeline-name <pipeline-name>

# Check build logs
aws logs describe-log-groups --log-group-name-prefix /aws/codebuild/
```

## Test SAM Deployment

**Get your SAM stack outputs:**
```bash
aws cloudformation describe-stacks \
  --stack-name your-project-env-sam \
  --query 'Stacks[0].Outputs'
```

**Example: If your SAM app is a CRUD API:**
```bash
# Get API URL from SAM stack
API_URL=$(aws cloudformation describe-stacks \
  --stack-name your-project-env-sam \
  --query 'Stacks[0].Outputs[?OutputKey==`ApiUrl`].OutputValue' \
  --output text)

# Test your SAM application
curl -X GET $API_URL
```

## Useful Commands

```bash
npm run build    # Compile TypeScript
npx cdk synth    # Generate CloudFormation
npx cdk diff     # Compare changes
npx cdk deploy   # Deploy pipeline
npx cdk destroy  # Delete pipeline
```

## Troubleshooting

```bash
# Check credentials
aws sts get-caller-identity

# List connections
aws codeconnections list-connections

# Bootstrap if needed
cdk bootstrap
```
