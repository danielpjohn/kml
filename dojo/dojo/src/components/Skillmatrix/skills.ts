
import axios from 'axios';

export const fetchSkillData = async () => {
  try {
    console.log('Fetching skill data...');
    const res = await axios.get('http://127.0.0.1:8000/skill-matrix/');
    console.log('API Response Data:', res.data);
    return res.data;
  } catch (error) {
    console.error('Error fetching skill data:', error);
    throw error;
  }
};