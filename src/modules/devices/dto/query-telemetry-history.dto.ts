import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class QueryTelemetryHistoryDto {
    @ApiPropertyOptional({
        example: 'temperature,humidity',
        description: 'Comma-separated telemetry keys (if omitted, fetches all keys)',
    })
    @IsOptional()
    @IsString()
    keys?: string;

    @ApiPropertyOptional({
        description: 'Start timestamp in ms (default: 24 hours ago)',
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    startTs?: number;

    @ApiPropertyOptional({
        description: 'End timestamp in ms (default: now)',
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    endTs?: number;

    @ApiPropertyOptional({ default: 100, minimum: 1, maximum: 1000 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(1000)
    limit?: number = 100;
}