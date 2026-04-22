/**
 * Sample doctors data
 * Used for testing and demonstration of search/filter functionality
 */
export const doctorsData = [
  { name: "Dr. Rajesh Kumar", specialist: "Cardiologist", place: "Bangalore", fee: 600 },
  { name: "Dr. Anjali Sharma", specialist: "Dermatologist", place: "Chennai", fee: 500 },
  { name: "Dr. Vivek Reddy", specialist: "Orthopedic", place: "Hyderabad", fee: 700 },
  { name: "Dr. Priya Nair", specialist: "Gynecologist", place: "Kochi", fee: 650 },
  { name: "Dr. Amit Verma", specialist: "Neurologist", place: "Delhi", fee: 900 },
  { name: "Dr. Sneha Patil", specialist: "Dentist", place: "Pune", fee: 400 },
  { name: "Dr. Kiran Shetty", specialist: "ENT Specialist", place: "Mangalore", fee: 450 },
  { name: "Dr. Rahul Mehta", specialist: "General Physician", place: "Mumbai", fee: 300 },
  { name: "Dr. Lakshmi Iyer", specialist: "Endocrinologist", place: "Coimbatore", fee: 800 },
  { name: "Dr. Arjun Singh", specialist: "Urologist", place: "Chandigarh", fee: 750 },
  { name: "Dr. Neha Kapoor", specialist: "Psychiatrist", place: "Delhi", fee: 850 },
  { name: "Dr. Manish Gupta", specialist: "Oncologist", place: "Jaipur", fee: 1200 },
  { name: "Dr. Kavya Rao", specialist: "Pediatrician", place: "Bangalore", fee: 500 },
  { name: "Dr. Suresh Babu", specialist: "Pulmonologist", place: "Trivandrum", fee: 700 },
  { name: "Dr. Ritu Malhotra", specialist: "Ophthalmologist", place: "Noida", fee: 550 },
  { name: "Dr. Ajay Kulkarni", specialist: "Gastroenterologist", place: "Nagpur", fee: 950 },
  { name: "Dr. Deepa Menon", specialist: "Rheumatologist", place: "Kochi", fee: 1000 },
  { name: "Dr. Harish Gowda", specialist: "Nephrologist", place: "Mysore", fee: 850 },
  { name: "Dr. Pooja Saxena", specialist: "Allergist", place: "Lucknow", fee: 600 },
  { name: "Dr. Sanjay Das", specialist: "Hematologist", place: "Kolkata", fee: 1100 },
];

/**
 * Get all unique places from doctors data
 */
export const getUniquePlaces = () => {
  return [...new Set(doctorsData.map(doc => doc.place))].sort();
};

/**
 * Get all unique specializations from doctors data
 */
export const getUniqueSpecialists = () => {
  return [...new Set(doctorsData.map(doc => doc.specialist))].sort();
};

/**
 * Search doctors by place and specialist
 * @param {string} place - Location to search for
 * @param {string} specialist - Specialization to search for
 * @returns {Array} Filtered array of doctors
 */
export const searchDoctors = (place = "", specialist = "") => {
  return doctorsData.filter((doctor) => {
    const matchesPlace = place === "" || doctor.place.toLowerCase().includes(place.toLowerCase());
    const matchesSpecialist = specialist === "" || doctor.specialist.toLowerCase().includes(specialist.toLowerCase());
    return matchesPlace && matchesSpecialist;
  });
};
