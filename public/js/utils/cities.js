import {baseUrl} from "./utils.js";

const getAllLocations = async () => {
    try {
        const res = await fetch(`${baseUrl}/v1/location/`);
        return await res.json();
    }catch (error){
        console.error(error);
    }
}

export {
    getAllLocations
}