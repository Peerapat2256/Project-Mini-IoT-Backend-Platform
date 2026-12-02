import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDeviceDto {
    @ApiProperty({ example: 'Temperature Sensor 01' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ example: 'TEMP-001' })
    @IsString()
    @IsNotEmpty()
    deviceCode: string;

    @ApiProperty({ example: 'TEMPERATURE' })
    @IsString()
    @IsNotEmpty()
    deviceType: string;

    @ApiPropertyOptional({ example: 'Greenhouse temperature sensor' })
    @IsString()
    @IsOptional()
    description?: string;
}
