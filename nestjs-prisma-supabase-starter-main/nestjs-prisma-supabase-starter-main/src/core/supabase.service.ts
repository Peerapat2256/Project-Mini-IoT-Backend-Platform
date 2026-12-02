import { createClient } from "@supabase/supabase-js"
import { Injectable } from '@nestjs/common'

@Injectable()
export class SupabaseService {
    client = createClient(
        process.env.SUPABASE_URL!,
        process.env.SUPABASE_ANON_KEY!
    )
}