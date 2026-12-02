import {
    BadGatewayException,
    Injectable,
    Logger,
    NotFoundException,
    ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

export interface TelemetryPoint {
    ts: number;
    value: string | number | boolean | null;
}

export type TelemetryResponse = Record<string, TelemetryPoint[]>;

@Injectable()
export class ThingsboardService {
    private readonly logger = new Logger(ThingsboardService.name);
    private readonly http: AxiosInstance;
    private readonly baseUrl: string;
    private readonly username: string;
    private readonly password: string;
    private token: string | null = null;

    constructor(private readonly configService: ConfigService) {
        this.baseUrl = (
            this.configService.get<string>('THINGSBOARD_BASE_URL') ?? ''
        ).replace(/\/+$/, '');
        this.username = this.configService.get<string>('THINGSBOARD_USERNAME') ?? '';
        this.password = this.configService.get<string>('THINGSBOARD_PASSWORD') ?? '';

        this.http = axios.create({
            baseURL: this.baseUrl,
            timeout: 10000,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    // 1. Login เพื่อรับ JWT Token
    async login(): Promise<string> {
        if (!this.baseUrl || !this.username || !this.password) {
            throw new ServiceUnavailableException(
                'ThingsBoard credentials are not configured',
            );
        }

        try {
            const { data } = await this.http.post<{ token: string }>('/api/auth/login', {
                username: this.username,
                password: this.password,
            });
            this.token = data.token;
            return this.token;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                throw new BadGatewayException(
                    `ThingsBoard authentication failed (${error.response.status})`,
                );
            }
            this.logger.error('Unable to connect to ThingsBoard for login', error);
            throw new ServiceUnavailableException(
                'Cannot connect to ThingsBoard server',
            );
        }
    }

    // ตัวช่วยยิง Request กลาง: แนบ JWT + Auto Retry เมื่อ Token หมดอายุ (401)
    private async request<T>(path: string, retryOn401 = true): Promise<T> {
        if (!this.token) {
            await this.login();
        }

        try {
            const { data } = await this.http.get<T>(path, {
                headers: { 'X-Authorization': `Bearer ${this.token}` },
            });
            return data;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                const status = error.response.status;

                if (status === 401 && retryOn401) {
                    this.logger.warn('ThingsBoard token expired, refreshing token...');
                    this.token = null;
                    await this.login();
                    return this.request<T>(path, false);
                }

                if (status === 404) {
                    throw new NotFoundException('Device not found in ThingsBoard');
                }

                throw new BadGatewayException(`ThingsBoard API error (${status})`);
            }

            if (
                error instanceof NotFoundException ||
                error instanceof BadGatewayException ||
                error instanceof ServiceUnavailableException
            ) {
                throw error;
            }

            this.logger.error(`ThingsBoard request failed: ${path}`, error);
            throw new ServiceUnavailableException(
                'Cannot connect to ThingsBoard server',
            );
        }
    }


    async getDevice(tbDeviceId: string): Promise<Record<string, unknown>> {
        return this.request<Record<string, unknown>>(`/api/device/${tbDeviceId}`);
    }

    async getTelemetryKeys(tbDeviceId: string): Promise<string[]> {
        return this.request<string[]>(
            `/api/plugins/telemetry/DEVICE/${tbDeviceId}/keys/timeseries`,
        );
    }

    async getLatestTelemetry(
        tbDeviceId: string,
        keys?: string,
    ): Promise<TelemetryResponse> {
        const params = new URLSearchParams({ useStrictDataTypes: 'true' });
        if (keys) {
            params.set('keys', keys);
        }
        return this.request<TelemetryResponse>(
            `/api/plugins/telemetry/DEVICE/${tbDeviceId}/values/timeseries?${params.toString()}`,
        );
    }

    async getTelemetryHistory(
        tbDeviceId: string,
        keys: string,
        startTs: number,
        endTs: number,
        limit = 100,
    ): Promise<TelemetryResponse> {
        const params = new URLSearchParams({
            keys,
            startTs: String(startTs),
            endTs: String(endTs),
            limit: String(limit),
            useStrictDataTypes: 'true',
        });
        return this.request<TelemetryResponse>(
            `/api/plugins/telemetry/DEVICE/${tbDeviceId}/values/timeseries?${params.toString()}`,
        );
    }

    async sendOneWayRpc(
        tbDeviceId: string,
        method: string,
        params: unknown,
        retryOn401 = true,
    ): Promise<void> {
        if (!this.token) {
            await this.login();
        }

        try {
            const response = await fetch(
                `${this.baseUrl}/api/rpc/oneway/${tbDeviceId}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Authorization': `Bearer ${this.token}`,
                    },
                    body: JSON.stringify({ method, params }),
                    signal: AbortSignal.timeout(10000),
                },
            );

            if (response.status === 401 && retryOn401) {
                this.logger.warn('ThingsBoard token expired, refreshing token...');
                this.token = null;
                await this.login();
                return this.sendOneWayRpc(tbDeviceId, method, params, false);
            }

            if (response.status === 404) {
                throw new NotFoundException('Device not found in ThingsBoard');
            }

            // ถ้าบอร์ด ESP32 ปิดอยู่/ไม่ได้ต่อ MQTT ThingsBoard มักตอบ 408 หรือ 504
            if (response.status === 408 || response.status === 504) {
                throw new ServiceUnavailableException(
                    'Device is offline or did not respond to RPC',
                );
            }

            if (!response.ok) {
                throw new BadGatewayException(
                    `ThingsBoard RPC error (${response.status})`,
                );
            }
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof BadGatewayException ||
                error instanceof ServiceUnavailableException
            ) {
                throw error;
            }
            this.logger.error(`ThingsBoard RPC failed: ${method}`, error);
            throw new ServiceUnavailableException(
                'Cannot connect to ThingsBoard server',
            );
        }
    }
}