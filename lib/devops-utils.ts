import { Construct } from "constructs";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as cdk from "aws-cdk-lib";

interface DevOpsUtilsProps {
    projectName: string;
    envName: string;
}

export default class DevOpsUtils extends Construct {
    public readonly ArtifactsBucket: s3.Bucket;

    constructor(scope: Construct, id: string, props: DevOpsUtilsProps) {
        super(scope, id);

        // Create an S3 bucket for storing logs
        this.ArtifactsBucket = new s3.Bucket(this, "ArtifactsBucket" , {
            bucketName: `${props.envName}-${props.projectName}-bucket`,
            versioned: true,
            publicReadAccess: false,
            removalPolicy: cdk.RemovalPolicy.DESTROY, // Only for dev/test environments
            blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL, // Block all public access
        });
    }
}