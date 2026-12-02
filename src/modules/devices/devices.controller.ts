import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DevicesService } from './devices.service';
import { CreateDeviceDto } from './dto/create-device.dto';
import { UpdateDeviceDto } from './dto/update-device.dto';

@ApiTags('Devices')
@Controller('devices')
export class DevicesController {
    constructor(private readonly devicesService: DevicesService) { }

    @Get()
    @ApiOperation({ summary: 'Get all devices' })
    findAll() {
        return this.devicesService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get device by ID' })
    findOne(@Param('id') id: string) {
        return this.devicesService.findOne(id);
    }

    @Post()
    @ApiOperation({ summary: 'Create a new device' })
    create(@Body() createDeviceDto: CreateDeviceDto) {
        return this.devicesService.create(createDeviceDto);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update a device by ID' })
    update(@Param('id') id: string, @Body() updateDeviceDto: UpdateDeviceDto) {
        return this.devicesService.update(id, updateDeviceDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a device by ID' })
    remove(@Param('id') id: string) {
        return this.devicesService.remove(id);
    }
}