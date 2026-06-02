const { sql } = require('../config/db');

const getUserProfile = async (userId) => {
  const result = await new sql.Request()
    .input('id', sql.Int, userId)
    .query(`SELECT id, name, email, role, phone, dob, address, created_at
            FROM Users WHERE id = @id`);
  return result.recordset[0] || null;
};

const updateUserProfile = async (userId, data) => {
  const { name, phone, dob, address } = data;
  const result = await new sql.Request()
    .input('id',      sql.Int,         userId)
    .input('name',    sql.NVarChar,    name)
    .input('phone',   sql.VarChar(20), phone)
    .input('dob',     sql.Date,        dob)
    .input('address', sql.NVarChar,    address)
    .query(`UPDATE Users
            SET name = @name, phone = @phone, dob = @dob, address = @address
            WHERE id = @id;
            SELECT id, name, email, role, phone, dob, address, created_at
            FROM Users WHERE id = @id`);
  return result.recordset[0] || null;
};

const getUserByEmail = async (email) => {
  const result = await new sql.Request()
    .input('email', sql.NVarChar, email)
    .query(`SELECT id, name, email, role, password
            FROM Users WHERE email = @email`);
  return result.recordset[0] || null;
};

const getUserPasswordHash = async (userId) => {
  const result = await new sql.Request()
    .input('id', sql.Int, userId)
    .query('SELECT password FROM Users WHERE id = @id');
  return result.recordset[0]?.password || null;
};

const updatePassword = async (userId, hashedPassword) => {
  const result = await new sql.Request()
    .input('id',       sql.Int,      userId)
    .input('password', sql.NVarChar, hashedPassword)
    .query('UPDATE Users SET password = @password WHERE id = @id');
  return result.rowsAffected[0];
};

module.exports = { getUserProfile, updateUserProfile, getUserByEmail, getUserPasswordHash, updatePassword };
