import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsIn } from 'class-validator';

export class ControlLedDto {
    @ApiProperty({ example: 1, enum: [1, 2], description: 'LED number (1 or 2)' })
    @IsIn([1, 2])
    setLed: 1 | 2;

    @ApiProperty({ example: true, description: 'true = ON, false = OFF' })
    @IsBoolean()
    state: boolean;
}