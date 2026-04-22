/**
 * Generate a unique Jitsi meeting link
 * @param {string} doctorName - Doctor's name
 * @param {string} roomId - Unique room identifier
 * @returns {string} Complete Jitsi meeting URL
 */
export const generateMeetingLink = (doctorName, roomId) => {
  const baseUrl = "https://meet.jitsi.org";
  const sanitizedName = doctorName
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
  const roomName = `${sanitizedName}-${roomId}`;
  return `${baseUrl}/${roomName}`;
};

/**
 * Generate a unique room ID
 * @returns {string} Unique room ID
 */
export const generateRoomId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Generate a booking ID
 * @returns {string} Unique booking ID
 */
export const generateBookingId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `BK-${timestamp}-${random}`;
};

/**
 * Check if consultation time is upcoming
 * @param {string} scheduledAt - ISO datetime string
 * @returns {boolean} True if upcoming
 */
export const isUpcomingConsultation = (scheduledAt) => {
  return new Date(scheduledAt) > new Date();
};

/**
 * Get status based on consultation time
 * @param {string} scheduledAt - ISO datetime string
 * @returns {string} Status (upcoming, ongoing, or completed)
 */
export const getConsultationStatus = (scheduledAt) => {
  const now = new Date();
  const consultationTime = new Date(scheduledAt);
  const thirtyMinutesAfter = new Date(consultationTime.getTime() + 30 * 60000);

  if (now < consultationTime) {
    return "confirmed";
  } else if (now >= consultationTime && now <= thirtyMinutesAfter) {
    return "ongoing";
  } else {
    return "completed";
  }
};
