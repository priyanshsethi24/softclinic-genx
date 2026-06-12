# SoftClinic GenX - Offline Deployment System Architecture

## System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Browser]
        MOBILE[Mobile Devices]
    end

    subgraph "Application Server Layer"
        LB[Load Balancer/Nginx]
        
        subgraph "Frontend Applications"
            ANGULAR[Angular Web App<br/>Port: 4200]
        end
        
        subgraph "Backend Services"
            API[API Gateway<br/>Port: 5000]
            AUTH[Authentication Service<br/>Port: 5001]
            PATIENT[Patient Service<br/>Port: 5002]
            OPD[OPD Service<br/>Port: 5003]
            IPD[IPD Service<br/>Port: 5004]
            LAB[Lab Service<br/>Port: 5005]
            PHARMACY[Pharmacy Service<br/>Port: 5006]
            BILLING[Accounting/Billing Service<br/>Port: 5007]
            CPOE[CPOE Service<br/>Port: 5008]
            INVENTORY[Inventory Service<br/>Port: 5009]
            HR[HR Service<br/>Port: 5010]
            NOTIFY[Notification Service<br/>Port: 5011]
        end
    end

    subgraph "Integration Layer"
        MSG[Message Queue<br/>RabbitMQ/Redis]
        CACHE[Cache Layer<br/>Redis]
        FILE[File Storage<br/>Local/NAS]
        
        subgraph "External Integrations"
            LAB_INT[Lab Equipment Integration]
            PRINT[Print Service]
            REPORT[Report Generator]
        end
    end

    subgraph "Database Server Layer"
        subgraph "Primary Database"
            MAIN_DB[(PostgreSQL/SQL Server<br/>Primary DB<br/>Port: 5432/1433)]
        end
        
        subgraph "Database Replicas"
            READ_DB[(Read Replica<br/>Optional)]
        end
    end

    subgraph "Backup Server Layer"
        BACKUP_SVC[Backup Service<br/>Automated Scheduler]
        
        subgraph "Backup Storage"
            DB_BACKUP[(Database Backups<br/>Daily/Weekly/Monthly)]
            FILE_BACKUP[(File Backups<br/>Documents/Images)]
            CONFIG_BACKUP[(Configuration Backups)]
        end
        
        BACKUP_MONITOR[Backup Monitoring<br/>& Alerts]
    end

    subgraph "Infrastructure Services"
        MONITOR[Monitoring Service<br/>Prometheus/Grafana]
        LOG[Log Aggregation<br/>ELK Stack]
        SECURITY[Security Scanner<br/>Firewall]
    end

    %% Client to Application Server
    WEB --> LB
    MOBILE --> LB
    LB --> ANGULAR
    ANGULAR --> API

    %% API Gateway to Services
    API --> AUTH
    API --> PATIENT
    API --> OPD
    API --> IPD
    API --> LAB
    API --> PHARMACY
    API --> BILLING
    API --> CPOE
    API --> INVENTORY
    API --> HR
    API --> NOTIFY

    %% Services to Integration Layer
    AUTH -.-> CACHE
    PATIENT --> MSG
    OPD --> MSG
    IPD --> MSG
    LAB --> MSG
    PHARMACY --> MSG
    BILLING --> MSG
    CPOE --> MSG
    INVENTORY --> MSG
    HR --> MSG
    NOTIFY --> MSG

    %% Integration Layer Connections
    MSG --> LAB_INT
    MSG --> PRINT
    MSG --> REPORT
    PATIENT --> FILE
    LAB --> FILE
    PHARMACY --> FILE
    BILLING --> FILE

    %% Services to Database
    AUTH --> MAIN_DB
    PATIENT --> MAIN_DB
    OPD --> MAIN_DB
    IPD --> MAIN_DB
    LAB --> MAIN_DB
    PHARMACY --> MAIN_DB
    BILLING --> MAIN_DB
    CPOE --> MAIN_DB
    INVENTORY --> MAIN_DB
    HR --> MAIN_DB
    NOTIFY --> MAIN_DB

    %% Database Replication
    MAIN_DB -.->|Replication| READ_DB
    READ_DB -.->|Read Operations| API

    %% Backup Connections
    MAIN_DB -->|Automated Backup| BACKUP_SVC
    FILE -->|File Backup| BACKUP_SVC
    BACKUP_SVC --> DB_BACKUP
    BACKUP_SVC --> FILE_BACKUP
    BACKUP_SVC --> CONFIG_BACKUP
    BACKUP_SVC --> BACKUP_MONITOR

    %% Monitoring Connections
    LB -.->|Metrics| MONITOR
    API -.->|Metrics| MONITOR
    MAIN_DB -.->|Metrics| MONITOR
    BACKUP_SVC -.->|Status| MONITOR
    
    %% Logging
    API -.->|Logs| LOG
    AUTH -.->|Logs| LOG
    PATIENT -.->|Logs| LOG
    BILLING -.->|Logs| LOG

    %% Security
    SECURITY -.->|Protection| LB
    SECURITY -.->|Scan| API

    style WEB fill:#e1f5ff
    style MOBILE fill:#e1f5ff
    style LB fill:#fff4e6
    style ANGULAR fill:#b3e5fc
    style API fill:#c8e6c9
    style MAIN_DB fill:#ffccbc
    style BACKUP_SVC fill:#f8bbd0
    style MSG fill:#d1c4e9
    style CACHE fill:#d1c4e9
    style MONITOR fill:#ffe0b2
```

## Component Details

### 1. Application Server Layer

**Frontend Applications:**
- Angular Web Application (Port 4200)
- Serves all UI modules (Patient, OPD, IPD, Lab, Pharmacy, Billing, etc.)

**Backend Services:**
- API Gateway: Central entry point for all API requests
- Authentication Service: User authentication and authorization
- Patient Service: Patient registration and management
- OPD Service: Outpatient department operations
- IPD Service: Inpatient department operations
- Lab Service: Laboratory management
- Pharmacy Service: Pharmacy and medication management
- Accounting/Billing Service: Financial transactions
- CPOE Service: Computerized Physician Order Entry
- Inventory Service: Stock and inventory management
- HR Service: Human resources management
- Notification Service: Alerts and notifications

### 2. Database Server Layer

**Primary Database:**
- PostgreSQL or SQL Server
- Stores all application data
- Configured for high availability

**Read Replica (Optional):**
- Offloads read operations
- Improves performance for reporting

### 3. Backup Server Layer

**Components:**
- Automated Backup Service with scheduler
- Database backups (Daily incremental, Weekly full)
- File storage backups (Documents, images, reports)
- Configuration backups
- Backup monitoring and alerting system

**Backup Strategy:**
- Daily incremental backups
- Weekly full backups
- Monthly archive backups
- Retention policy: 30 days online, 1 year archive

### 4. Integration Layer

**Message Queue (RabbitMQ/Redis):**
- Asynchronous communication between services
- Event-driven architecture support

**Cache Layer (Redis):**
- Session management
- Frequently accessed data caching
- Performance optimization

**File Storage:**
- Local file system or NAS
- Stores patient documents, images, reports

**External Integrations:**
- Lab equipment integration (HL7/ASTM protocols)
- Print service for prescriptions and reports
- Report generator for analytics

## Deployment Specifications

### Hardware Requirements

**Application Server:**
- CPU: 8+ cores
- RAM: 32GB minimum
- Storage: 500GB SSD
- OS: Ubuntu 20.04 LTS / Windows Server 2019

**Database Server:**
- CPU: 16+ cores
- RAM: 64GB minimum
- Storage: 2TB SSD (RAID 10)
- OS: Ubuntu 20.04 LTS / Windows Server 2019

**Backup Server:**
- CPU: 4+ cores
- RAM: 16GB minimum
- Storage: 10TB HDD (RAID 5/6)
- OS: Ubuntu 20.04 LTS

### Network Configuration

- Internal network: 10.0.0.0/24
- Application Server: 10.0.0.10
- Database Server: 10.0.0.20
- Backup Server: 10.0.0.30
- Firewall rules configured for service ports only

### Security Measures

- SSL/TLS encryption for all communications
- Database encryption at rest
- Regular security patches and updates
- Role-based access control (RBAC)
- Audit logging enabled
- Network segmentation
- Firewall protection

## High Availability Features

- Load balancer for application redundancy
- Database replication for failover
- Automated backup and recovery
- Health monitoring and alerting
- Service auto-restart on failure

## Monitoring and Maintenance

- Real-time performance monitoring
- Log aggregation and analysis
- Automated backup verification
- Disk space monitoring
- Service health checks
- Alert notifications (Email/SMS)
