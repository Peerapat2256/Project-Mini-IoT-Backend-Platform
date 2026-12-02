import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DevicesService } from './devices.service';
import { CreateDeviceDto } from './dto/create-device.dto';
import { UpdateDeviceDto } from './dto/update-device.dto';
import { QueryDeviceDto } from './dto/query-device.dto';

@ApiTags('Devices')
@Controller('devices')
export class DevicesController {
    constructor(private readonly devicesService: DevicesService) { }

    @Get()
    @ApiOperation({ summary: 'Get all devices (with pagination, search, filter)' })
    findAll(@Query() query: QueryDeviceDto) {
        return this.devicesService.findAll(query);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get device by ID' })
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.devicesService.findOne(id);
    }

    @Post()
    @ApiOperation({ summary: 'Create a new device' })
    create(@Body() createDeviceDto: CreateDeviceDto) {
        return this.devicesService.create(createDeviceDto);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update a device by ID' })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateDeviceDto: UpdateDeviceDto,
    ) {
        return this.devicesService.update(id, updateDeviceDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a device by ID' })
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.devicesService.remove(id);
    }
}