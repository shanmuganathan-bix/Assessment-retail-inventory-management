const bcrypt = require('bcryptjs');

async function generateHashes() {

    const users = [
        { name: 'Admin User', password: 'Admin@123' },
        { name: 'Warehouse Manager', password: 'Warehouse@123' },
        { name: 'Sales Manager', password: 'Sales@123' }
    ];

    for (const user of users) {
        const hash = await bcrypt.hash(user.password, 10);

        console.log({
            name: user.name,
            passwordHash: hash
        });
    }
}

generateHashes();