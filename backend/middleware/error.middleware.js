// Centralized error handler — controllers call next(err) on unexpected failures.
export const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  // MySQL duplicate-slot rejection (see appointments unique_doctor_slot constraint)
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'That slot was just booked by someone else. Please pick another.' });
  }

  res.status(err.status || 500).json({ message: err.message || 'Something went wrong on the server.' });
};

export const notFoundHandler = (req, res) => {
  res.status(404).json({ message: 'Route not found.' });
};
