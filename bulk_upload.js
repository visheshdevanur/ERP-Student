const fs = require('fs');
const csv = require('csv-parser');
const { createClient } = require('@supabase/supabase-js');

// 1. Setup Supabase Admin
const supabaseUrl = 'https://rtkrolewgfdstkybafal.supabase.co';
const supabaseServiceRoleKey = 'sb_secret_M5PMB3IXV8XZK6uHnT4vKA_dlTAuam0'; // NOT the anon key!
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

const users = [];

// 2. Read the CSV
fs.createReadStream('user.csv')
  .pipe(csv())
  .on('data', (row) => users.push(row))
  .on('end', async () => {
    console.log('CSV file successfully processed. Starting upload...');

    for (const user of users) {
      // Step A: Create the User in Auth
      const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true // This skips the email verification step
      });

      if (authError) {
        console.error(`Error creating auth for ${user.email}:`, authError.message);
        continue;
      }

      // Step B: Create the Profile using the new Auth ID
      // Use the exact column names from your Supabase Table
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: authUser.user.id,
          email: user.email,
          full_name: user.full_name, // Make sure this matches your CSV header
          role: user.role,
          branch: user.branch,
          semester: parseInt(user.semester), // Force this to be a number
          section: user.section
        });

      if (profileError) {
        console.error(`Error creating profile for ${user.email}:`, profileError.message);
      } else {
        console.log(`Successfully created: ${user.email}`);
      }
    }
    console.log('Bulk upload complete!');
  });