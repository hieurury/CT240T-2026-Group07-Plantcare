import axios from 'axios';

const API_BASE_URL = 'http://localhost:8081/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };
};

export const gardenService = {
    // 1. Lấy danh sách cây trong vườn của User
    getUserPlants: async (userId: number) => {
        const response = await axios.get(`${API_BASE_URL}/user-plants/user/${userId}`, getAuthHeaders());
        return response.data;
    },
};
