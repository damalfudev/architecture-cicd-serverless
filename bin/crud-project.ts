#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { CrudProjectStack } from '../lib/crud-project-stack';

const app = new cdk.App();
new CrudProjectStack(app, 'CrudProjectStack', {
  
env: {
      account: process.env.CDK_DEFAULT_ACCOUNT,
      region: process.env.CDK_DEFAULT_REGION

  },
stackName: `${process.env.ENV}-${process.env.PROJECT}-stack`});

//tagging the stack

cdk.Tags.of(app).add('project', process.env.PROJECT as string);
cdk.Tags.of(app).add('env', process.env.ENV as string);