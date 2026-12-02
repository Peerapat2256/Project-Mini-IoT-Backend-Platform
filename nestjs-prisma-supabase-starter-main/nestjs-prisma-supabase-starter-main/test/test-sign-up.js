import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env.development
const envPath = join(__dirname, '..', '.env.development');
dotenv.config({ path: envPath });  //C:\project\.env.development

console.log('Loading env from:', envPath);
console.log('SUPABASE_URL:', process.env.SUPABASE_URL ? '✓ Loaded' : '✗ Missing');
console.log('SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY ? '✓ Loaded' : '✗ Missing');
console.log('');

// Create Supabase client
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

console.log('Attempting to sign up...');

const { data, error } = await supabase.auth.signUp({
    email: 'example2@example.com',
    password: '123456',
    options: { data: { first_name: 'John' } },
});

if (error) {
    console.error('❌ Signup failed:', error.message);
    process.exit(1);
}

if (data.user) {
    console.log('✓ Signup successful!');
    console.log('User ID:', data.user.id);
    console.log('Email:', data.user.email);

    // Check if email confirmation is required
    if (!data.session) {
        console.log('\n⚠️  Email confirmation required.');
        console.log('Please check your email to confirm your account.');
    } else {
        console.log('\nJWT Token:');
        console.log(data.session.access_token);
        console.log('\nYou can use this token in your API requests as:');
        console.log('Authorization: Bearer ' + data.session.access_token);
    }
}
