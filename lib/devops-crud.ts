import { Construct } from 'constructs';
import * as codepipeline from "aws-cdk-lib/aws-codepipeline";
import * as codepipeline_actions from "aws-cdk-lib/aws-codepipeline-actions";
import * as cdk from 'aws-cdk-lib';
import * as codebuild from "aws-cdk-lib/aws-codebuild";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as iam from "aws-cdk-lib/aws-iam";

interface DevOpsCrudProps extends cdk.StackProps {
    readonly project: string;
    readonly envName: string;

    readonly githubOwner: string;
    readonly githubRepo: string;
    readonly githubBranch: string;
    readonly githubConnectionArn: string;


    readonly actifactsBucket: s3.Bucket;
    readonly parametersOverrides: { [key: string]: any };

}


export default class DevOpsCrud extends Construct {
    constructor(scope: Construct, id: string, props: DevOpsCrudProps) {
        super(scope, id);

        ////////////////////////////////////////////////////////////////////////////////


        const pipeline = new codepipeline.Pipeline(this, "Pipeline", {
            artifactBucket: props.actifactsBucket,
        });


        ///////////////////////////////////////////////////////////////////////////////////777

        const sourceOutput = new codepipeline.Artifact();

        //Source stage: Conectamos a Github
        pipeline.addStage({
            stageName: "Source",
            actions: [
                new codepipeline_actions.CodeStarConnectionsSourceAction({
                    actionName: "Github",
                    owner: props.githubOwner,
                    connectionArn: props.githubConnectionArn,
                    repo: props.githubRepo,
                    branch: props.githubBranch,
                    output: sourceOutput
                })
            ]
        });


        //build stage: codebuild project
        const buildProject = new codebuild.PipelineProject(this, "Codebuild", {
            environment: {
                buildImage: codebuild.LinuxArmBuildImage.AMAZON_LINUX_2_STANDARD_3_0,
                privileged: true,
                environmentVariables: {
                    S3_BUCKET_NAME: {
                        value: props.actifactsBucket.bucketName
                    }
                }
            },
            buildSpec: codebuild.BuildSpec.fromObjectToYaml({
                version: '0.2',
                phases: {
                    install: {
                        'runtime-versions': {
                            python: '3.11'
                        },
                    },
                    build: {
                        commands: [
                            'sam build',
                            'sam package --output-template-file packaged.yaml --s3-bucket ${S3_BUCKET_NAME}',
                        ]
                    }
                },
                artifacts: {
                    files: [
                        'packaged.yaml',
                    ]
                }
            })
        });


        // Permitir acceso al bucket
        buildProject.addToRolePolicy(new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ['s3:GetObject', 's3:PutObject'],
            resources: [props.actifactsBucket.bucketArn + '/*']
        }));

        const buildOutput = new codepipeline.Artifact();

        pipeline.addStage({
            stageName: "Build",
            actions: [
                new codepipeline_actions.CodeBuildAction({
                    actionName: "Build",
                    input: sourceOutput,
                    project: buildProject,
                    outputs: [buildOutput]
                })
            ]
        });

        //Creacion el stage de deploy
        pipeline.addStage({
            stageName: "Deploy",
            actions: [
                new codepipeline_actions.CloudFormationCreateUpdateStackAction({
                    actionName: "Deploy",
                    templatePath: buildOutput.atPath("packaged.yaml"),
                    adminPermissions: true,
                    stackName: `${props.project}-${props.envName}-sam`,
                    parameterOverrides: props.parametersOverrides,
                    extraInputs: [buildOutput],
                    cfnCapabilities: [
                        cdk.CfnCapabilities.AUTO_EXPAND,
                        cdk.CfnCapabilities.NAMED_IAM]
                })
            ]
        })

    }
}