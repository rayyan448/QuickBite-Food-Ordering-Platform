import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getMenu } from "../api";
import Menu from "../components/Menu";
import Header from "../components/Header";

function RestaurantMenu() {
  const { id } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const fetchMenu = async () => {
    try {
      const res = await getMenu(id);

      console.log("FULL RESPONSE 👉", res.data);
      setItems(res.data.items);
      console.log("ITEMS 👉", res.data.items);
      console.log("IS ARRAY 👉", Array.isArray(res.data.items));

      // 🔥 FORCE SAFE ARRAY
      setItems(Array.isArray(res.data.items) ? res.data.items : []);
    } catch (err) {
      console.error("Failed to load menu", err);
    } finally {
      setLoading(false);
    }
  };

  fetchMenu();
}, [id]);


  if (loading) return <p>Loading menu...</p>;

  return (
    <>
    <Header />
  <Menu items={items} />
  </>
  );
}

export default RestaurantMenu;
