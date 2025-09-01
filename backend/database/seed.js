const db = require('../config/database');
const bcrypt = require('bcryptjs');

/**
 * Sample data for seeding the database
 */

// Sample managers
const sampleManagers = [
    {
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@hospital.com',
        password: 'manager123' // Will be hashed
    },
    {
        name: 'Michael Chen',
        email: 'michael.chen@hospital.com',
        password: 'manager123' // Will be hashed
    }
];

// Sample staff - 15 healthcare workers across departments
const sampleStaff = [
    // ICU Department (5 staff)
    {
        name: 'Dr. Emily Rodriguez',
        email: 'emily.rodriguez@hospital.com',
        department: 'ICU',
        role: 'ICU Physician',
        hire_date: '2020-03-15'
    },
    {
        name: 'Nurse Jennifer Walsh',
        email: 'jennifer.walsh@hospital.com',
        department: 'ICU',
        role: 'ICU Nurse',
        hire_date: '2019-08-22'
    },
    {
        name: 'Dr. Marcus Thompson',
        email: 'marcus.thompson@hospital.com',
        department: 'ICU',
        role: 'ICU Physician',
        hire_date: '2021-01-10'
    },
    {
        name: 'Nurse Lisa Park',
        email: 'lisa.park@hospital.com',
        department: 'ICU',
        role: 'ICU Nurse',
        hire_date: '2018-11-05'
    },
    {
        name: 'Respiratory Therapist David Kim',
        email: 'david.kim@hospital.com',
        department: 'ICU',
        role: 'Respiratory Therapist',
        hire_date: '2022-06-18'
    },
    
    // Emergency Department (5 staff)
    {
        name: 'Dr. Amanda Foster',
        email: 'amanda.foster@hospital.com',
        department: 'Emergency',
        role: 'Emergency Physician',
        hire_date: '2019-04-12'
    },
    {
        name: 'Nurse Robert Martinez',
        email: 'robert.martinez@hospital.com',
        department: 'Emergency',
        role: 'Emergency Nurse',
        hire_date: '2020-09-30'
    },
    {
        name: 'Dr. Kevin Liu',
        email: 'kevin.liu@hospital.com',
        department: 'Emergency',
        role: 'Emergency Physician',
        hire_date: '2021-07-25'
    },
    {
        name: 'Nurse Patricia Brown',
        email: 'patricia.brown@hospital.com',
        department: 'Emergency',
        role: 'Emergency Nurse',
        hire_date: '2017-12-08'
    },
    {
        name: 'Paramedic James Wilson',
        email: 'james.wilson@hospital.com',
        department: 'Emergency',
        role: 'Paramedic',
        hire_date: '2023-02-14'
    },
    
    // General Department (5 staff)
    {
        name: 'Dr. Rachel Green',
        email: 'rachel.green@hospital.com',
        department: 'General',
        role: 'General Physician',
        hire_date: '2018-05-20'
    },
    {
        name: 'Nurse Thomas Anderson',
        email: 'thomas.anderson@hospital.com',
        department: 'General',
        role: 'General Nurse',
        hire_date: '2019-10-15'
    },
    {
        name: 'Dr. Maria Gonzalez',
        email: 'maria.gonzalez@hospital.com',
        department: 'General',
        role: 'General Physician',
        hire_date: '2020-01-08'
    },
    {
        name: 'Nurse Christopher Lee',
        email: 'christopher.lee@hospital.com',
        department: 'General',
        role: 'General Nurse',
        hire_date: '2021-11-22'
    },
    {
        name: 'Physical Therapist Sarah Davis',
        email: 'sarah.davis@hospital.com',
        department: 'General',
        role: 'Physical Therapist',
        hire_date: '2022-03-10'
    }
];

/**
 * Generate work hours for the past 2 weeks with various risk scenarios
 */
function generateWorkHours(staffId, staffIndex) {
    const workHours = [];
    const today = new Date();
    
    // Generate different risk scenarios based on staff index
    for (let i = 13; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        let hours = 8;
        let overtime = 0;
        
        // Create different risk scenarios for different staff members
        switch (staffIndex % 5) {
            case 0: // High risk - consecutive days with overtime
                if (i < 10) { // Last 10 days straight
                    hours = 10;
                    overtime = 2;
                    if (date.getDay() === 0 || date.getDay() === 6) { // Weekend work
                        hours = 12;
                        overtime = 4;
                    }
                }
                break;
                
            case 1: // Medium risk - some overtime, few consecutive days
                if (i < 7 && i % 2 === 0) {
                    hours = 9;
                    overtime = 1;
                }
                if (date.getDay() === 6) { // Saturday work
                    hours = 8;
                    overtime = 0;
                }
                break;
                
            case 2: // Low risk - normal schedule
                if (date.getDay() !== 0 && date.getDay() !== 6) { // Weekdays only
                    hours = 8;
                    overtime = 0;
                } else {
                    continue; // Skip weekends
                }
                break;
                
            case 3: // High risk - excessive weekly hours
                if (i < 7) { // This week
                    hours = 12;
                    overtime = 4;
                    if (date.getDay() === 0) { // Sunday work too
                        hours = 10;
                        overtime = 2;
                    }
                }
                break;
                
            case 4: // Medium-High risk - weekend work pattern
                hours = 8;
                if (date.getDay() === 0 || date.getDay() === 6) { // Weekend work
                    hours = 10;
                    overtime = 2;
                }
                if (i < 5) { // Recent consecutive days
                    hours = 9;
                    overtime = 1;
                }
                break;
        }
        
        if (hours > 0) {
            workHours.push({
                staff_id: staffId,
                date: dateStr,
                hours_worked: hours,
                overtime_hours: overtime
            });
        }
    }
    
    return workHours;
}

/**
 * Calculate risk score based on work hours
 */
function calculateRiskScore(staffId, workHours) {
    let score = 20; // Base score
    const factors = {
        baseScore: 20,
        consecutiveDays: 0,
        overtimeHours: 0,
        weeklyHours: 0,
        weekendWork: 0
    };
    
    // Sort work hours by date
    const sortedHours = workHours.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Calculate consecutive work days
    let consecutiveDays = 0;
    let maxConsecutive = 0;
    let lastDate = null;
    
    sortedHours.forEach(wh => {
        const currentDate = new Date(wh.date);
        if (lastDate) {
            const dayDiff = (currentDate - lastDate) / (1000 * 60 * 60 * 24);
            if (dayDiff === 1) {
                consecutiveDays++;
            } else {
                maxConsecutive = Math.max(maxConsecutive, consecutiveDays);
                consecutiveDays = 1;
            }
        } else {
            consecutiveDays = 1;
        }
        lastDate = currentDate;
    });
    maxConsecutive = Math.max(maxConsecutive, consecutiveDays);
    
    const consecutivePoints = Math.min(maxConsecutive * 10, 30);
    factors.consecutiveDays = consecutivePoints;
    score += consecutivePoints;
    
    // Calculate weekly overtime (last 7 days)
    const lastWeek = sortedHours.slice(-7);
    const weeklyOvertime = lastWeek.reduce((sum, wh) => sum + wh.overtime_hours, 0);
    const overtimePoints = Math.min(weeklyOvertime * 15, 25);
    factors.overtimeHours = overtimePoints;
    score += overtimePoints;
    
    // Check weekly hours (last 7 days)
    const weeklyHours = lastWeek.reduce((sum, wh) => sum + wh.hours_worked, 0);
    if (weeklyHours > 60) {
        factors.weeklyHours = 20;
        score += 20;
    }
    
    // Calculate weekend work (last 30 days)
    const weekendWork = sortedHours.filter(wh => {
        const date = new Date(wh.date);
        return date.getDay() === 0 || date.getDay() === 6;
    }).length;
    const weekendPoints = Math.min(weekendWork * 5, 15);
    factors.weekendWork = weekendPoints;
    score += weekendPoints;
    
    // Determine risk level
    let riskLevel;
    if (score <= 40) riskLevel = 'Low';
    else if (score <= 70) riskLevel = 'Medium';
    else riskLevel = 'High';
    
    return { score, riskLevel, factors: JSON.stringify(factors) };
}

/**
 * Seed the database with sample data
 */
async function seedDatabase() {
    try {
        console.log('Starting database seeding...');
        
        // Clear existing data
        console.log('Clearing existing data...');
        db.prepare('DELETE FROM alerts').run();
        db.prepare('DELETE FROM risk_scores').run();
        db.prepare('DELETE FROM work_hours').run();
        db.prepare('DELETE FROM staff').run();
        db.prepare('DELETE FROM managers').run();
        
        // Insert managers
        console.log('Inserting managers...');
        const insertManager = db.prepare(`
            INSERT INTO managers (name, email, password_hash)
            VALUES (?, ?, ?)
        `);
        
        for (const manager of sampleManagers) {
            const hashedPassword = await bcrypt.hash(manager.password, 10);
            insertManager.run(manager.name, manager.email, hashedPassword);
        }
        
        // Insert staff
        console.log('Inserting staff...');
        const insertStaff = db.prepare(`
            INSERT INTO staff (name, email, department, role, hire_date)
            VALUES (?, ?, ?, ?, ?)
        `);
        
        const staffIds = [];
        sampleStaff.forEach((staff, index) => {
            const result = insertStaff.run(
                staff.name,
                staff.email,
                staff.department,
                staff.role,
                staff.hire_date
            );
            staffIds.push({ id: result.lastInsertRowid, index });
        });
        
        // Insert work hours
        console.log('Inserting work hours...');
        const insertWorkHour = db.prepare(`
            INSERT INTO work_hours (staff_id, date, hours_worked, overtime_hours)
            VALUES (?, ?, ?, ?)
        `);
        
        const allWorkHours = [];
        staffIds.forEach(({ id, index }) => {
            const workHours = generateWorkHours(id, index);
            workHours.forEach(wh => {
                insertWorkHour.run(wh.staff_id, wh.date, wh.hours_worked, wh.overtime_hours);
                allWorkHours.push(wh);
            });
        });
        
        // Calculate and insert risk scores
        console.log('Calculating and inserting risk scores...');
        const insertRiskScore = db.prepare(`
            INSERT INTO risk_scores (staff_id, date, score, risk_level, factors)
            VALUES (?, ?, ?, ?, ?)
        `);
        
        const insertAlert = db.prepare(`
            INSERT INTO alerts (staff_id, message, risk_score)
            VALUES (?, ?, ?)
        `);
        
        staffIds.forEach(({ id, index }) => {
            const staffWorkHours = allWorkHours.filter(wh => wh.staff_id === id);
            const riskData = calculateRiskScore(id, staffWorkHours);
            const today = new Date().toISOString().split('T')[0];
            
            insertRiskScore.run(
                id,
                today,
                riskData.score,
                riskData.riskLevel,
                riskData.factors
            );
            
            // Create alert for high-risk staff
            if (riskData.riskLevel === 'High') {
                const staffName = sampleStaff[index].name;
                const message = `High burnout risk detected for ${staffName} (Score: ${riskData.score})`;
                insertAlert.run(id, message, riskData.score);
            }
        });
        
        // Display seeding results
        const stats = {
            managers: db.prepare('SELECT COUNT(*) as count FROM managers').get().count,
            staff: db.prepare('SELECT COUNT(*) as count FROM staff').get().count,
            work_hours: db.prepare('SELECT COUNT(*) as count FROM work_hours').get().count,
            risk_scores: db.prepare('SELECT COUNT(*) as count FROM risk_scores').get().count,
            alerts: db.prepare('SELECT COUNT(*) as count FROM alerts').get().count
        };
        
        console.log('Database seeding completed successfully!');
        console.log('Seeding statistics:', stats);
        
        // Show risk distribution
        const riskDistribution = db.prepare(`
            SELECT risk_level, COUNT(*) as count 
            FROM risk_scores 
            GROUP BY risk_level
        `).all();
        
        console.log('Risk level distribution:', riskDistribution);
        
        return true;
    } catch (error) {
        console.error('Error seeding database:', error);
        return false;
    }
}

/**
 * Check if database needs seeding
 */
function needsSeeding() {
    try {
        const staffCount = db.prepare('SELECT COUNT(*) as count FROM staff').get().count;
        return staffCount === 0;
    } catch (error) {
        console.error('Error checking if seeding needed:', error);
        return true;
    }
}

module.exports = {
    seedDatabase,
    needsSeeding,
    sampleManagers,
    sampleStaff
};