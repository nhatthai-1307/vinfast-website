const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

mongoose.connect('mongodb://127.0.0.1:27017/vinfast').then(async () => {
  const adminHash = await bcrypt.hash('admin123', 10);
  const staffHash = await bcrypt.hash('staff123', 10);
  const userHash = await bcrypt.hash('user123', 10);

  await mongoose.connection.db.collection('users').updateOne(
    { email: 'admin@gmail.com' },
    { $set: { password: adminHash, isEmailConfirmed: true, role: 'admin' } }
  );

  await mongoose.connection.db.collection('users').updateOne(
    { email: 'staff@gmail.com' },
    { $set: { password: staffHash, isEmailConfirmed: true, role: 'staff' } }
  );

  await mongoose.connection.db.collection('users').updateOne(
    { email: 'user@gmail.com' },
    { $set: { password: userHash, isEmailConfirmed: true, role: 'customer' } }
  );

  await mongoose.connection.db.collection('users').updateMany(
    {},
    { $set: { isEmailConfirmed: true } }
  );

  console.log('DONE! All users confirmed and reset:');
  console.log('- admin@gmail.com / admin123');
  console.log('- staff@gmail.com / staff123');
  console.log('- user@gmail.com / user123');
  mongoose.disconnect();
});
