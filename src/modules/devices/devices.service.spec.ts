import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { DevicesService } from './devices.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ThingsboardService } from '../../core/thingsboard/thingsboard.service';

describe('DevicesService', () => {
  let service: DevicesService;

  // สร้าง Mock แทน Database และ ThingsBoard จริง
  const mockPrismaService = {
    device: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const mockThingsboardService = {
    getLatestTelemetry: jest.fn(),
    getTelemetryKeys: jest.fn(),
    getTelemetryHistory: jest.fn(),
  };

  const sampleDevice = {
    id: '51c04234-67ce-46dc-a86d-a294f2172352',
    name: 'Temperature Sensor 01',
    deviceCode: 'TEMP-001',
    deviceType: 'TEMPERATURE',
    description: 'Greenhouse sensor',
    thingsboardDeviceId: '24920e60-ed59-11f1-baf8-553532a6c409',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DevicesService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: ThingsboardService, useValue: mockThingsboardService },
      ],
    }).compile();

    service = module.get<DevicesService>(DevicesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated devices with meta', async () => {
      mockPrismaService.device.findMany.mockResolvedValue([sampleDevice]);
      mockPrismaService.device.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.data).toEqual([sampleDevice]);
      expect(result.meta).toEqual({
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });
  });

  describe('findOne', () => {
    it('should return a device when found', async () => {
      mockPrismaService.device.findUnique.mockResolvedValue(sampleDevice);

      const result = await service.findOne(sampleDevice.id);
      expect(result).toEqual(sampleDevice);
    });

    it('should throw NotFoundException when device does not exist', async () => {
      mockPrismaService.device.findUnique.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create a new device when deviceCode is unique', async () => {
      mockPrismaService.device.findUnique.mockResolvedValue(null);
      mockPrismaService.device.create.mockResolvedValue(sampleDevice);

      const result = await service.create({
        name: 'Temperature Sensor 01',
        deviceCode: 'TEMP-001',
        deviceType: 'TEMPERATURE',
      });

      expect(result).toEqual(sampleDevice);
      expect(mockPrismaService.device.create).toHaveBeenCalledTimes(1);
    });

    it('should throw ConflictException when deviceCode already exists', async () => {
      mockPrismaService.device.findUnique.mockResolvedValue(sampleDevice);

      await expect(
        service.create({
          name: 'Duplicate Sensor',
          deviceCode: 'TEMP-001',
          deviceType: 'TEMPERATURE',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('getLatestTelemetry', () => {
    it('should return formatted latest telemetry from ThingsBoard', async () => {
      mockPrismaService.device.findUnique.mockResolvedValue(sampleDevice);
      mockThingsboardService.getLatestTelemetry.mockResolvedValue({
        temperature: [{ ts: 1700000000000, value: 32.5 }],
        humidity: [{ ts: 1700000000000, value: 75.2 }],
      });

      const result = await service.getLatestTelemetry(sampleDevice.id);

      expect(result).toEqual({
        deviceCode: 'TEMP-001',
        telemetry: { temperature: 32.5, humidity: 75.2 },
        source: 'thingsboard',
      });
    });

    it('should throw BadRequestException if device is not linked to ThingsBoard', async () => {
      mockPrismaService.device.findUnique.mockResolvedValue({
        ...sampleDevice,
        thingsboardDeviceId: null,
      });

      await expect(service.getLatestTelemetry(sampleDevice.id)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});