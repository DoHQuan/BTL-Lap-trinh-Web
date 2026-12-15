import React, { useState, useEffect } from "react";
import { List, ListItem, ListItemText } from "@mui/material";
import { Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function UserList() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchModel("/api/user/list")
      .then(setUsers)
      .catch((error) => console.error("Lỗi khi tải người dùng:", error));
  }, []);

  return (
    <List component="nav">
      {users.map((user) => (
        <ListItem key={user._id} component={Link} to={`/users/${user._id}`}>
          <ListItemText primary={user.first_name + " " + user.last_name} />
        </ListItem>
      ))}
    </List>
  );
}

export default UserList;
