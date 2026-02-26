import type { RequirementAnalysis, ArchitectureResearch } from "./types";

export function generateMermaidDiagram(
  analysis: RequirementAnalysis,
  architecture: ArchitectureResearch
): string {
  const archLower = architecture.selectedArchitecture.toLowerCase();

  if (archLower.includes("microservice")) {
    return generateMicroservicesDiagram(analysis);
  } else if (archLower.includes("serverless")) {
    return generateServerlessDiagram(analysis);
  } else if (archLower.includes("event")) {
    return generateEventDrivenDiagram(analysis);
  } else {
    return generateLayeredDiagram(analysis);
  }
}

function shorten(name: string, maxLen = 20): string {
  return name.length > maxLen ? name.slice(0, maxLen - 1) + "..." : name;
}

function generateLayeredDiagram(analysis: RequirementAnalysis): string {
  const mods = analysis.keyModules.slice(0, 6);

  let d = `graph TB
    subgraph PRESENTATION["Presentation Layer"]
        WEB["Web Frontend"]
        ADMIN["Admin Dashboard"]
        MOBILEAPI["REST API"]
    end

    subgraph SECURITY["Security"]
        AUTH["Authentication"]
        AUTHZ["Authorization"]
    end

    subgraph BUSINESS["Business Logic Layer"]`;

  mods.forEach((m, i) => {
    d += `\n        BL${i}["${shorten(m.name)}"]`;
  });

  d += `
    end

    subgraph DATAACCESS["Data Access Layer"]
        REPO["Repository Layer"]
        ORM["ORM / Query Builder"]
    end

    subgraph PERSISTENCE["Persistence"]
        MAINDB[("Primary Database")]
        CACHEDB[("Cache / Redis")]
        SEARCHIDX[("Search Index")]
    end

    subgraph EXTERNAL["External Integrations"]
        EMAILSVC["Email Service"]
        FILESVC["File Storage"]
        PAYMENTSVC["Payment Gateway"]
        MSGSVC["Push Notifications"]
    end

    WEB --> AUTH
    ADMIN --> AUTH
    MOBILEAPI --> AUTH
    AUTH --> AUTHZ`;

  mods.forEach((_, i) => {
    d += `\n    AUTHZ --> BL${i}`;
  });

  mods.forEach((_, i) => {
    d += `\n    BL${i} --> REPO`;
  });

  d += `
    REPO --> ORM
    ORM --> MAINDB
    ORM --> CACHEDB
    ORM --> SEARCHIDX`;

  if (mods.length > 0) d += `\n    BL0 --> EMAILSVC`;
  if (mods.length > 1) d += `\n    BL1 --> FILESVC`;
  if (mods.length > 2) d += `\n    BL2 --> PAYMENTSVC`;
  if (mods.length > 3) d += `\n    BL3 --> MSGSVC`;

  return d;
}

function generateMicroservicesDiagram(analysis: RequirementAnalysis): string {
  const mods = analysis.keyModules.slice(0, 6);

  let d = `graph TB
    subgraph CLIENTS["Clients"]
        WEB["Web App"]
        MOBILE["Mobile App"]
        THIRDPARTY["Third Party API"]
    end

    subgraph INGRESS["API Gateway"]
        LB["Load Balancer"]
        GW["API Gateway"]
        AUTHN["Auth / JWT"]
    end

    subgraph SERVICES["Microservices"]`;

  mods.forEach((m, i) => {
    d += `\n        SVC${i}["${shorten(m.name)} Service"]`;
  });

  d += `
    end

    subgraph MESSAGING["Async Communication"]
        MQ["Message Broker"]
        EVTBUS["Event Bus"]
    end

    subgraph DATA["Data Stores"]`;

  mods.slice(0, 4).forEach((m, i) => {
    d += `\n        DB${i}[("${shorten(m.name, 12)} DB")]`;
  });

  d += `
        SHARED[("Shared Cache")]
    end

    subgraph INFRA["Infrastructure"]
        LOG["Logging / ELK"]
        MONITOR["Monitoring"]
        CONFIG["Config Server"]
        DISCO["Service Discovery"]
    end

    WEB --> LB
    MOBILE --> LB
    THIRDPARTY --> LB
    LB --> GW
    GW --> AUTHN`;

  mods.forEach((_, i) => {
    d += `\n    AUTHN --> SVC${i}`;
  });

  mods.forEach((_, i) => {
    d += `\n    SVC${i} --> MQ`;
    if (i < 4) d += `\n    SVC${i} --> DB${i}`;
    d += `\n    SVC${i} --> SHARED`;
  });

  d += `
    MQ --> EVTBUS`;

  mods.forEach((_, i) => {
    d += `\n    EVTBUS --> SVC${i}`;
  });

  d += `
    SVC0 --> LOG
    GW --> MONITOR
    GW --> CONFIG
    AUTHN --> DISCO`;

  return d;
}

function generateServerlessDiagram(analysis: RequirementAnalysis): string {
  const mods = analysis.keyModules.slice(0, 6);

  let d = `graph TB
    subgraph CLIENTS["Client Layer"]
        WEB["Web App / SPA"]
        MOBILE["Mobile App"]
    end

    subgraph EDGE["Edge / CDN"]
        CDN["CDN / CloudFront"]
        WAF["WAF / Firewall"]
    end

    subgraph APILAYER["API Layer"]
        APIGW["API Gateway"]
        AUTHLAMBDA["Auth Authorizer"]
    end

    subgraph COMPUTE["Serverless Functions"]`;

  mods.forEach((m, i) => {
    d += `\n        FN${i}["${shorten(m.name)}"]`;
  });

  d += `
    end

    subgraph STORAGE["Managed Storage"]
        DYNAMO[("DynamoDB / NoSQL")]
        RDS[("SQL Database")]
        S3["Object Storage / S3"]
    end

    subgraph ASYNC["Async Processing"]
        SQS["Message Queue"]
        SNS["Pub/Sub Notifications"]
        STEP["Step Functions"]
    end

    subgraph SERVICES["Managed Services"]
        COGNITO["Auth / Cognito"]
        SES["Email Service"]
        CLOUDWATCH["Monitoring"]
    end

    WEB --> CDN
    MOBILE --> CDN
    CDN --> WAF
    WAF --> APIGW
    APIGW --> AUTHLAMBDA`;

  mods.forEach((_, i) => {
    d += `\n    AUTHLAMBDA --> FN${i}`;
  });

  mods.forEach((_, i) => {
    d += `\n    FN${i} --> DYNAMO`;
    if (i % 2 === 0) d += `\n    FN${i} --> SQS`;
    if (i % 3 === 0) d += `\n    FN${i} --> S3`;
  });

  d += `
    SQS --> STEP
    STEP --> SNS
    AUTHLAMBDA --> COGNITO
    FN0 --> SES
    FN0 --> CLOUDWATCH`;

  return d;
}

function generateEventDrivenDiagram(analysis: RequirementAnalysis): string {
  const mods = analysis.keyModules.slice(0, 6);

  let d = `graph TB
    subgraph SOURCES["Event Sources"]
        WEBUI["Web Application"]
        RESTAPI["REST API"]
        WEBHOOK["Webhooks"]
        CRON["Scheduled Jobs"]
    end

    subgraph INGESTION["Event Ingestion"]
        APIGW["API Gateway"]
        VALIDATOR["Event Validator"]
    end

    subgraph BROKER["Event Broker"]
        KAFKA["Kafka / Event Bus"]
        REGISTRY["Schema Registry"]
        DLQ["Dead Letter Queue"]
    end

    subgraph PROCESSORS["Event Processors"]`;

  mods.forEach((m, i) => {
    d += `\n        PROC${i}["${shorten(m.name)} Handler"]`;
  });

  d += `
    end

    subgraph STORES["Data Stores"]
        EVENTDB[("Event Store")]
        READDB[("Read Model DB")]
        CACHESTORE[("Cache Layer")]
    end

    subgraph OUTPUTS["Outputs / Side Effects"]
        NOTIFY["Notifications"]
        EMAILOUT["Email Dispatch"]
        ANALYTICS["Analytics"]
    end

    WEBUI --> APIGW
    RESTAPI --> APIGW
    WEBHOOK --> APIGW
    CRON --> APIGW
    APIGW --> VALIDATOR
    VALIDATOR --> KAFKA
    KAFKA --> REGISTRY`;

  mods.forEach((_, i) => {
    d += `\n    KAFKA --> PROC${i}`;
    d += `\n    PROC${i} --> EVENTDB`;
    d += `\n    PROC${i} --> READDB`;
  });

  d += `
    KAFKA --> DLQ
    READDB --> CACHESTORE
    CACHESTORE --> RESTAPI`;

  if (mods.length > 0) d += `\n    PROC0 --> NOTIFY`;
  if (mods.length > 1) d += `\n    PROC1 --> EMAILOUT`;
  if (mods.length > 2) d += `\n    PROC2 --> ANALYTICS`;

  return d;
}
