// auth.js
const { createClient } = supabase;

// We attach it to window to ensure all your dashboard files can easily access it
window._supabase = createClient(
    'https://rtkrolewgfdstkybafal.supabase.co',
    'sb_publishable_N89TcvYiZh-0E0guQkrkLg_QwKd_dZM'
);

window.processLogin = async function(email, password, branch = 'CSE', sem = '4', sec = 'A') {
    // 1. Authenticate the user
    const { data: authData, error: authError } = await window._supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });

    if (authError) throw authError;

    // 2. Fetch the user's role from the profiles table
    const { data: profile, error: profileError } = await window._supabase
        .from('profiles')
        .select('role')
        .eq('id', authData.user.id)
        .single();

    // FIXED: Throwing the error ensures the catch block in index.html resets the UI button
    if (profileError || !profile) {
        throw new Error("Role not found in profiles table. Please contact administration.");
    }

    // 3. Route based on role
    if (profile.role === 'teacher') {
        localStorage.setItem('selectedBranch', branch);
        localStorage.setItem('selectedSem', sem);
        localStorage.setItem('selectedSec', sec);
        window.location.href = 'teacher.html';
    } else {
        window.location.href = 'student.html';
    }
};

// --- NEW FEATURE: Auto-Redirect Active Sessions ---
// If the user is already logged in, skip the login screen and go to the dashboard
window.checkActiveSession = async function() {
    // Only run this check if we are on the login page (index.html)
    if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
        const { data: { session } } = await window._supabase.auth.getSession();
        
        if (session) {
            // Fetch role to know where to redirect them
            const { data: profile } = await window._supabase
                .from('profiles')
                .select('role')
                .eq('id', session.user.id)
                .single();
                
            if (profile?.role === 'teacher') {
                window.location.href = 'teacher.html';
            } else if (profile?.role === 'student' || profile?.role === null) {
                window.location.href = 'student.html';
            }
        }
    }
};

// Run the session check as soon as the page loads
document.addEventListener('DOMContentLoaded', window.checkActiveSession);