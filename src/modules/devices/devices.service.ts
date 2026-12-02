import {
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDeviceDto } from './dto/create-device.dto';
import { UpdateDeviceDto } from './dto/update-device.dto';
import { QueryDeviceDto } from './dto/query-device.dto';

@Injectable()
export class DevicesService {
    constructor(private readonly prisma: PrismaService) { }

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
}