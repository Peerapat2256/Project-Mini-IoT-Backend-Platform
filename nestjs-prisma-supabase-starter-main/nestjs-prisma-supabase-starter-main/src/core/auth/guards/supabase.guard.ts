import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common'
import { SupabaseService } from 'src/core/supabase.service'

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
    constructor(private supabase: SupabaseService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest()

        const authHeader = request.headers.authorization
        if (!authHeader) throw new UnauthorizedException('No token')

        const token = authHeader.replace('Bearer ', '')

        const { data, error } = await this.supabase.client.auth.getUser(token)

        if (error || !data.user) {
            throw new UnauthorizedException('Invalid token')
        }

        // attach user to request
        request.user = data.user

        return true
    }
}
