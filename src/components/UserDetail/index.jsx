import React , { useEffect, useState } from "react";
import {Typography,Button} from "@mui/material";
import "./styles.css";
import {useParams} from "react-router-dom";
import models from "../../modelData/models";
import { Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
/**
 * Define UserDetail, a React component of Project 4.
 */
function UserDetail() {
    const {userId} = useParams();
    const [user, setUser] = useState(null);
    const [error, setError] = useState(null);

    useEffect(()=>{
      setUser(null);
      setError(null);

      fetchModel(`/api/user/${userId}`)
      .then((data)=> setUser(data))
      .catch((error)=> setError(error));


    }, [userId]);

    console.log(user);
    if(!user){
      return(
        <div>Không tìm thấy người dùng</div>
      )
    }
    else{
      return(
        <div>
          <Typography>Họ và tên: {user.first_name} {user.last_name}</Typography>
          <Typography>Địa chỉ: {user.location}</Typography>
          <Typography>Mô tả: {user.description}</Typography>
          <Typography>Nghề nghiệp: {user.occupation}</Typography>

          <Button variant="contained" component={Link} to={`/photos/${user._id}`}>Xem ảnh</Button>
        </div>
      )
    }
  
}

export default UserDetail;
