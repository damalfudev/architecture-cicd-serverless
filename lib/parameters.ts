import { Construct } from 'constructs';
import { CfnParameter } from 'aws-cdk-lib';


export default class Parameters extends Construct {

    public readonly environment: string;
    public readonly projectName: string;


    public readonly githubConnectionArn: string;
    public readonly githubOwner: string;
    public readonly githubBranch: string;
    public readonly githubRepo: string;

    

    constructor(scope: Construct, id: string) {
        super(scope, id);

        //Parametros para todas los constructores
        //Variables de entorno

        const envParam = new CfnParameter(this, "Environment", {
            default: process.env.ENV
        });

        const projectParam = new CfnParameter(this, "ProjectName", {
            default: process.env.PROJECT
        });


        const githubConnectionArnParam = new CfnParameter(scope, "GithubConnectionArn", {
            type: "String",
            description: "The ARN of the CodeStar Connection to use for GitHub (example: arn:aws:codeconnections:us-east-1:123456789012:connection/your-connection-id)"
        });

        const githubOwnerParam = new CfnParameter(scope, "GithubOwner", {
            type: "String",
            description: "The owner of the GitHub repository (example: your-github-username)"
        });

        const githubRepoParam = new CfnParameter(scope, "GithubRepo", {
            type: "String",
            description: "The name of the GitHub repository (example: backend-crud)"
        });

        const githubBranchParam = new CfnParameter(scope, "GithubBranch", {
            type: "String",
            description: "The branch of the GitHub repository (example: main)"
        });


        this.environment = envParam.valueAsString;
        this.projectName = projectParam.valueAsString;
        this.githubConnectionArn = githubConnectionArnParam.valueAsString;
        this.githubOwner = githubOwnerParam.valueAsString;
        this.githubRepo = githubRepoParam.valueAsString;
        this.githubBranch = githubBranchParam.valueAsString;
    }
}




