import React, {useState, useEffect} from "react";
import { Typography,Card, CardMedia, CardContent, Divider, TextField, Button } from "@mui/material";
import { useParams, Link, useLocation } from "react-router-dom";
import "./styles.css";

import models from "../../modelData/models";
import fetchModel from "../../lib/fetchModelData";
/**
 * Define UserPhotos, a React component of Project 4.
 */
function UserPhotos () {
    const {userId} = useParams();


    const [photos, setPhotos] = useState([]);
    const [error1, setError1] = useState([]);
    const [error2, setError2] = useState([]);
    const [user, setUser] = useState(null);
    const [comments, setComments] = useState([]);
    const [commentError, setCommentsError] = useState({});
    const [sending, setSending] = useState({});
    const location = useLocation();
    useEffect(()=>{
      fetchModel(`/api/user/${userId}`)
      .then((data)=> {
        setUser(data);
        console.log("User: " + data)
      })
      .catch((error)=> setError1(error));

      fetchModel(`/api/photo/photosOfUser/${userId}`)
      .then((data) => {
        setPhotos(data);
        console.log("photos:", data);
        console.log("Bình luận ảnh đầu:", data[0]?.comments);
      })
      .catch((error) => setError2(error));
    },[userId, location.key]);
    async function handleAddCommnet(photoId){
      const text = comments[photoId]?.trim();
      
      if(!text || sending[photoId]) return;

      setSending(prev =>({
        ...prev,
        [photoId]: true,
      }));
      setCommentsError(prev =>({
        ...prev,
        [photoId]:""
      }));
      try{
        const response = await fetch(`/commentsOfPhoto/${photoId}`, {
          method: "POST",
          headers:{
            "Content-Type":"application/json",
          },
          body : JSON.stringify({
            comment: text,
          })
        })
        const data = await response.json();
        if(!response.ok){
          throw new Error(data.message ||"Gửi bình luận thất bại");
        }

        setPhotos(prevPhoto=> prevPhoto.map(photo=> photo._id === photoId 
          ? {
            ...photo,
            comments: [...photo.comments, data],
          }
          : photo
        ))
        setComments(prev => ({
          ...prev,
          [photoId]: ""
        }));
      }
      catch (error){
        setCommentsError(prev=>({
          ...prev,
          [photoId]: error.message,
        }));
      }
      finally{
        setSending(prev => ({
          ...prev,
          [photoId]: false,
        }))
      }
    }
    return (
      <div>
        {photos.map((item, index)=>(
          <Card key={index._id}>
            <CardMedia component="img" image={`/images/${item.file_name}`}></CardMedia>
            <CardContent>
              Đăng ngày: {formatDate(item.date_time)}
              <Divider />
              Bình luận: {" "}
              {item.comments.length ? (
                item.comments.map((cm) =>(
                  <div key = {cm._id}>
                    <Link to={`/users/${cm.user._id}`}>
                      {cm.user.first_name} {cm.user.last_name}
                    </Link>
                    <Typography>{cm.comment}</Typography>
                    <Typography variant="caption">
                      {formatDate(cm.date_time)}
                    </Typography>
                  </div>
                )

              )) 
              : (<span>Chưa có bình luận nào</span>)
              }
          </CardContent>
          <Divider xs={{my: 2}} />
          <TextField 
            fullWidths
            label="Viết bình luân..."
            value={comments[item._id] || ""}
            onChange = {e => setComments(prev=> ({
              ...prev,
              [item._id]: e.target.value,
            }))}
          ></TextField>
          <Button
            variant="contained"
            sx={{mt:1}}
            disable={!comments[item._id]?.trim() || !!sending[item._id]}
            onClick={()=> handleAddCommnet(item._id)}
          >
            {sending[item._id] ? "Đang gửi ..." : "Gửi bình luận"}
          </Button>
          </Card>
        ))}
      </div>
    )

}
const formatDate = (dateStr) => new Date(dateStr).toLocaleString("vi-VN");
export default UserPhotos;
