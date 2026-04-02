import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Menu = () => {
    const [menu, setMenu] = useState([]);

    useEffect(() => {
        axios.get('/api/menu/')
            .then(res => setMenu(res.data))
            .catch(err => console.error(err));
    }, []);

    return (
        <div>
            <h2>Weekly Mess Menu</h2>
            <table className="menu-table">
                <thead>
                    <tr>
                        <th>Day</th>
                        <th>Meal</th>
                        <th>Items</th>
                    </tr>
                </thead>
                <tbody>
                    {menu.map((m, index) => (
                        <tr key={index}>
                            <td>{m.day}</td>
                            <td>{m.meal_type}</td>
                            <td>
                                {m.menu_items.map(i => i.item_name).join(', ')}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Menu;
