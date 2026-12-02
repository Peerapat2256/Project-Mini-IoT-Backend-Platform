import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDeviceDto } from './dto/create-device.dto';
import { UpdateDeviceDto } from './dto/update-device.dto';
import { QueryDeviceDto } from './dto/query-device.dto';
import { ThingsboardModule } from '../../core/thingsboard/thingsboard.module';
import { ThingsboardService } from '../../core/thingsboard/thingsboard.service';
import { QueryTelemetryHistoryDto } from './dto/query-telemetry-history.dto';
import { ControlCurtainDto } from './dto/control-curtain.dto';
import { ControlLedDto } from './dto/control-led.dto';


// import { QueryTelemetryHistoryDto } from './dto/query-telemetry-history.dto';

@Injectable()
export class DevicesService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly thingsboardService: ThingsboardService,
    ) { }

    async findAll(query: QueryDeviceDto) {
        const { page = 1, limit = 10, search, deviceType } = query;
        const skip = (page - 1) * limit;

        const where: Prisma.DeviceWhereInput = {};
        if (search) {
            where.name = { contains: search, mode: 'insensitive' };
        }
        if (deviceType) {
            where.deviceType = deviceType;
        }

        const [data, total] = await Promise.all([
            this.prisma.device.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.device.count({ where }),
        ]);

        return {
            data,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOne(id: string) {
        const device = await this.prisma.device.findUnique({ where: { id } });
        if (!device) {
            throw new NotFoundException(`Device with ID "${id}" not found`);
        }
        return device;
    }

    async create(createDeviceDto: CreateDeviceDto) {
        const existing = await this.prisma.device.findUnique({
            where: { deviceCode: createDeviceDto.deviceCode },
        });
        if (existing) {
            throw new ConflictException(
                `Device with code "${createDeviceDto.deviceCode}" already exists`,
            );
        }

        return this.prisma.device.create({
            data: createDeviceDto,
        });
    }

    async update(id: string, updateDeviceDto: UpdateDeviceDto) {
        const device = await this.findOne(id);

        if (
            updateDeviceDto.deviceCode &&
            updateDeviceDto.deviceCode !== device.deviceCode
        ) {
            const existing = await this.prisma.device.findUnique({
                where: { deviceCode: updateDeviceDto.deviceCode },
            });
            if (existing) {
                throw new ConflictException(
                    `Device with code "${updateDeviceDto.deviceCode}" already exists`,
                );
            }
        }

        return this.prisma.device.update({
            where: { id },
            data: updateDeviceDto,
        });
    }

    async remove(id: string) {
        await this.findOne(id);
        await this.prisma.device.delete({ where: { id } });
        return { message: 'Device deleted successfully', id };
    }

    async getLatestTelemetry(id: string) {
        const device = await this.findOne(id);
        if (!device.thingsboardDeviceId) {
            throw new BadRequestException(
                `Device "${device.deviceCode}" is not linked to a ThingsBoard device`,
            );
        }

        const raw = await this.thingsboardService.getLatestTelemetry(
            device.thingsboardDeviceId,
        );

        // แปลง { temperature: [{ ts, value: 32.5 }] } -> { temperature: 32.5 }
        const telemetry: Record<string, string | number | boolean | null> = {};
        for (const [key, points] of Object.entries(raw)) {
            if (points.length > 0) {
                telemetry[key] = points[0].value;
            }
        }

        return {
            deviceCode: device.deviceCode,
            telemetry,
            source: 'thingsboard',
        };
    }

    async getTelemetryHistory(id: string, query: QueryTelemetryHistoryDto) {
        const device = await this.findOne(id);
        if (!device.thingsboardDeviceId) {
            throw new BadRequestException(
                `Device "${device.deviceCode}" is not linked to a ThingsBoard device`,
            );
        }

        const endTs = query.endTs ?? Date.now();
        const startTs = query.startTs ?? endTs - 24 * 60 * 60 * 1000; // ย้อนหลัง 24 ชม.
        const limit = query.limit ?? 100;

        let keys = query.keys;
        if (!keys) {
            const allKeys = await this.thingsboardService.getTelemetryKeys(
                device.thingsboardDeviceId,
            );
            if (allKeys.length === 0) {
                return {
                    deviceCode: device.deviceCode,
                    range: { startTs, endTs },
                    telemetry: {},
                    source: 'thingsboard',
                };
            }
            keys = allKeys.join(',');
        }

        const telemetry = await this.thingsboardService.getTelemetryHistory(
            device.thingsboardDeviceId,
            keys,
            startTs,
            endTs,
            limit,
        );

        return {
            deviceCode: device.deviceCode,
            range: { startTs, endTs },
            telemetry,
            source: 'thingsboard',
        };
    }

    async controlLed(id: string, dto: ControlLedDto) {
        const device = await this.findOne(id);
        if (!device.thingsboardDeviceId) {
            throw new BadRequestException(
                `Device "${device.deviceCode}" is not linked to a ThingsBoard device`,
            );
        }

        const method = dto.setLed === 1 ? 'setLed1' : 'setLed2';
        await this.thingsboardService.sendOneWayRpc(
            device.thingsboardDeviceId,
            method,
            dto.state,
        );

        return {
            deviceCode: device.deviceCode,
            led: dto.setLed,
            state: dto.state,
            method,
            status: 'sent',
        };
    }

    async controlCurtain(id: string, dto: ControlCurtainDto) {
        const device = await this.findOne(id);
        if (!device.thingsboardDeviceId) {
            throw new BadRequestException(
                `Device "${device.deviceCode}" is not linked to a ThingsBoard device`,
            );
        }

        await this.thingsboardService.sendOneWayRpc(
            device.thingsboardDeviceId,
            'setCurtain',
            dto.angle,
        );

        return {
            deviceCode: device.deviceCode,
            angle: dto.angle,
            method: 'setCurtain',
            status: 'sent',
        };
    }

}