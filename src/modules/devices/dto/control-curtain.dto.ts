import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

export class ControlCurtainDto {
    @ApiProperty({ example: 90, minimum: 0, maximum: 180, description: 'Curtain servo angle (0-180)' })
    @IsInt()
    @Min(0)
    @Max(180)
    angle: number;
}