import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import Parameters from './parameters';
import DevOpsUtils from './devops-utils';
import DevOpsCrud from './devops-crud';


// import * as sqs from 'aws-cdk-lib/aws-sqs';

export class CrudProjectStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);


    //Parameters
    const parameters = new Parameters(this, "Parameters");

    //CICD
    const devOpsUtils = new DevOpsUtils(this, "DevOpsUtils", {
      projectName: parameters.projectName,
      envName: parameters.environment
    });

    new DevOpsCrud(this, "DevOpsRag", {
      project: parameters.projectName,
      envName: parameters.environment,

      githubOwner: parameters.githubOwner,
      githubRepo: parameters.githubRepo,
      githubBranch: parameters.githubBranch,
      githubConnectionArn: parameters.githubConnectionArn,

      actifactsBucket: devOpsUtils.ArtifactsBucket,

      parametersOverrides: {
        Environment: parameters.environment,
        ProjectName: parameters.projectName,
      },

    });

  }
}
