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
import { QueryTelemetryHistoryDto } from './dto/query-telemetry-history.dto';
import { ControlLedDto } from './dto/control-led.dto';
import { ControlCurtainDto } from './dto/control-curtain.dto';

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

    @Get(':id/telemetry/latest')
    @ApiOperation({ summary: 'Get latest telemetry from ThingsBoard' })
    getLatestTelemetry(@Param('id', ParseUUIDPipe) id: string) {
        return this.devicesService.getLatestTelemetry(id);
    }
    @Get(':id/telemetry/history')
    @ApiOperation({ summary: 'Get telemetry history from ThingsBoard' })
    getTelemetryHistory(
        @Param('id', ParseUUIDPipe) id: string,
        @Query() query: QueryTelemetryHistoryDto,
    ) {
        return this.devicesService.getTelemetryHistory(id, query);
    }
    @Post(':id/led')
    @ApiOperation({ summary: 'Turn setLed1 or setLed2 ON/OFF via ThingsBoard RPC' })
    controlLed(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() controlLedDto: ControlLedDto,
    ) {
        return this.devicesService.controlLed(id, controlLedDto);
    }

    @Post(':id/curtain')
    @ApiOperation({ summary: 'Set curtain servo angle (0-180) via ThingsBoard RPC' })
    controlCurtain(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() controlCurtainDto: ControlCurtainDto,
    ) {
        return this.devicesService.controlCurtain(id, controlCurtainDto);
    }

}