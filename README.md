# Mini IoT Backend Platform

Backend REST API สำหรับจัดการอุปกรณ์ IoT (Device Metadata) บน **Supabase PostgreSQL** ผ่าน **Prisma ORM** และอ่านข้อมูล **Telemetry** แบบ Real-time / Historical จาก **ThingsBoard** สร้างด้วย **NestJS + TypeScript**

---

## Tech Stack

- **Backend Framework:** NestJS + TypeScript
- **Database:** Supabase PostgreSQL (Development)
- **ORM:** Prisma v6
- **IoT Platform:** ThingsBoard Cloud / CE REST API
- **Validation:** `class-validator` + `class-transformer` (Global `ValidationPipe`)
- **API Documentation:** Swagger (`@nestjs/swagger`)
- **Testing:** Jest (`@nestjs/testing`) & Postman

---

## Architecture & Request Flow

![Request Flow & System Diagram](./dirgram/Mini%20IoT%20Backend%20Platform.drawio.png)

```mermaid
flowchart LR
  Client["Client / Swagger / Postman"] --> Pipe["ValidationPipe + DTO"]
  Pipe --> Controller["Controller Layer"]
  Controller --> Service["Service Layer (Business Logic)"]
  Service --> Prisma["PrismaService"]
  Prisma --> Supabase[("Supabase PostgreSQL\n(Device Metadata)")]
  Service --> TBService["ThingsboardService\n(JWT + Auto-Refresh 401)"]
  TBService --> TB["ThingsBoard Cloud\n(Time-series Telemetry)"]
  ESP32["ESP32 / Wokwi (DHT22)"] -->|MQTT| TB
```

### หน้าที่ของแต่ละ Layer
- **Module (`*.module.ts`):** จัดกลุ่ม Controller และ Service ของฟีเจอร์เดียวกัน และจัดการ Dependency Injection
- **DTO + ValidationPipe (`dto/*.dto.ts`):** ตรวจสอบความถูกต้องและแปลงชนิดข้อมูลของ Request ก่อนส่งเข้า Controller
- **Controller (`*.controller.ts`):** รับ HTTP Request (Route, Params, Query, Body) ส่งต่อให้ Service และส่ง HTTP Response กลับ
- **Service (`*.service.ts`):** จัดการ Business Logic (CRUD, Pagination, Search, Filter, ตรวจ Duplicate, แปลงข้อมูล Telemetry)
- **Database Layer (`src/prisma/`):** จัดการการเชื่อมต่อ Supabase PostgreSQL ผ่าน Prisma Client
- **Integration Layer (`src/core/thingsboard/`):** จัดการการ Login รับ JWT, Auto-Refresh เมื่อ Token หมดอายุ (`401`), และจัดการกรณี ThingsBoard เชื่อมต่อไม่ได้ (`502`/`503`)

---

## Database Schema (ER Diagram)

![ER Diagram](./dirgram/erdirgram.svg)

### การทำงานร่วมกันระหว่าง Prisma และ PostgreSQL
1. กำหนดโครงสร้างตารางใน `prisma/schema.prisma` (ใช้ `@map` และ `@@map` เพื่อเชื่อม camelCase ใน TypeScript กับ snake_case ใน PostgreSQL)
2. รัน `npx prisma migrate dev` ผ่าน `DIRECT_URL` (พอร์ต `5432`) เพื่อสร้าง Migration SQL และอัปเดตตารางจริงบน Supabase
3. ตอนแอปรันจริง `PrismaService` จะเชื่อมผ่าน `DATABASE_URL` (Transaction Pooler พอร์ต `6543`) เพื่อยิง Query อย่างปลอดภัยและมี Type-Safety ครบถ้วน

---

## Project Structure

```text
├── dirgram/                        # ER Diagram & Request Flow Diagrams
├── prisma/
│   ├── migrations/                 # Database Migration Files
│   └── schema.prisma               # Prisma Schema (Table: devices)
├── src/
│   ├── core/
│   │   └── thingsboard/            # ThingsBoard REST API Integration Service
│   ├── modules/
│   │   ├── devices/                # Device Management & Telemetry Module
│   │   │   ├── dto/                # Create, Update, Query & Telemetry DTOs
│   │   │   ├── devices.controller.ts
│   │   │   ├── devices.service.ts
│   │   │   ├── devices.service.spec.ts
│   │   │   └── devices.module.ts
│   │   └── health/                 # Health Check API Module
│   ├── prisma/                     # Global PrismaModule & PrismaService
│   ├── app.module.ts               # Root Module
│   └── main.ts                     # Entry Point (Prefix, ValidationPipe, Swagger)
├── .env.example                    # Environment Variables Template
└── package.json
```

---

## Getting Started

### Prerequisites
- Node.js `v20+`
- Supabase Project (Development เท่านั้น)
- ThingsBoard Development / Cloud Account พร้อม Device ทดสอบ

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
คัดลอกไฟล์ `.env.example` เป็น `.env` แล้วกรอกค่าจริงของ Development Environment *(ห้าม Commit ไฟล์ `.env` ขึ้น Git)*:

```env
PORT=3000
NODE_ENV=development

# Supabase PostgreSQL
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-xxx.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-xxx.pooler.supabase.com:5432/postgres"

# ThingsBoard (Development)
THINGSBOARD_BASE_URL=https://eu.thingsboard.cloud
THINGSBOARD_USERNAME=your-email@example.com
THINGSBOARD_PASSWORD=your-password
```

### 3. Run Database Migration
```bash
npx prisma migrate dev
```

### 4. Start the Server
```bash
# Development mode (auto-reload)
npm run start:dev
```

- **Base URL:** `http://localhost:3000/api/v1`
- **Swagger UI:** `http://localhost:3000/api/docs`
- **OpenAPI JSON (สำหรับ Import เข้า Postman):** `http://localhost:3000/api/docs-json`

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/health` | ตรวจสอบสถานะการทำงานของเซิร์ฟเวอร์ |
| `GET` | `/api/v1/devices` | ดูรายการอุปกรณ์ (รองรับ `page`, `limit`, `search`, `deviceType`) |
| `GET` | `/api/v1/devices/:id` | ดูรายละเอียดอุปกรณ์ตาม UUID |
| `POST` | `/api/v1/devices` | เพิ่มอุปกรณ์ใหม่ |
| `PATCH` | `/api/v1/devices/:id` | แก้ไขข้อมูลอุปกรณ์ (รวมถึงผูก `thingsboardDeviceId`) |
| `DELETE` | `/api/v1/devices/:id` | ลบอุปกรณ์ |
| `GET` | `/api/v1/devices/:id/telemetry/latest` | อ่านค่า Telemetry ล่าสุดจาก ThingsBoard |
| `GET` | `/api/v1/devices/:id/telemetry/history` | อ่านค่า Telemetry ย้อนหลัง (`keys`, `startTs`, `endTs`, `limit`) |

### ตัวอย่าง Request / Response

#### `POST /api/v1/devices`
```json
{
  "name": "Smart Home ESP32 01",
  "deviceCode": "ESP32-HOME-01",
  "deviceType": "SMART_HOME_CONTROLLER",
  "description": "ESP32 with DHT22, 2 LEDs, and Servo",
  "thingsboardDeviceId": "24920e60-ed59-11f1-baf8-553532a6c409"
}
```

#### `GET /api/v1/devices/:id/telemetry/latest`
```json
{
  "deviceCode": "ESP32-HOME-01",
  "telemetry": {
    "temperature": 32.5,
    "humidity": 75.2
  },
  "source": "thingsboard"
}
```

---

## Error Handling

| HTTP Status | ความหมาย |
|---|---|
| `400 Bad Request` | ข้อมูล DTO ไม่ถูกต้อง, UUID ผิดรูปแบบ, หรืออุปกรณ์ยังไม่ได้ผูก `thingsboardDeviceId` |
| `404 Not Found` | ไม่พบอุปกรณ์ใน Supabase หรือ ThingsBoard |
| `409 Conflict` | `deviceCode` ซ้ำกับอุปกรณ์ที่มีอยู่แล้วในระบบ |
| `502 Bad Gateway` | ThingsBoard ยืนยันตัวตนไม่ผ่าน หรือตอบ Error กลับมา |
| `503 Service Unavailable` | ไม่สามารถเชื่อมต่อ ThingsBoard Server ได้ หรือหมดเวลาเชื่อมต่อ (Timeout) |

---

## Testing

รัน Unit Test ด้วยคำสั่ง:
```bash
npm test
```

### Test Results
```text
Test Suites: 4 passed, 4 total
Tests:       11 passed, 11 total
Snapshots:   0 total
```
ครอบคลุม Business Logic หลักใน `DevicesService`:
- Pagination (`data` และ `meta`)
- ค้นหาอุปกรณ์ (`findOne` สำเร็จ และ `NotFoundException`)
- สร้างอุปกรณ์ (`create` สำเร็จ และ `ConflictException` เมื่อ `deviceCode` ซ้ำ)
- อ่าน Latest Telemetry จาก ThingsBoard (แปลง Format สำเร็จ และ `BadRequestException` เมื่อยังไม่ได้ผูก `thingsboardDeviceId`)
