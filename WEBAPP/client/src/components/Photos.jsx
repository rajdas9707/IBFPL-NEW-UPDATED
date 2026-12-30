import React, { useState } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./photos.css";
import { Link } from "react-router-dom";
import { dateToIst } from "../utils/dateFormat.js";
import { baseUrl } from "../utils/Url.js";

export default function Photos() {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [data, setData] = useState([]);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!startDate || !endDate) {
      setError("Please select both start and end dates.");
      return;
    }

    try {
      // Send the date range to the backend to fetch data

      const response = await axios.get(`${baseUrl}api/photodata`, {
        params: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
      });
      if (response.status == 200) {
        setData(response.data);
        // console.log(response.data);

        // setData(response.data); // Set the fetched data
        setError(""); // Clear any previous errors
      }
    } catch (err) {
      setError("Error fetching data");
      setData([]);
    }
  };
  // console.log(data);
  return (
    <div className="history-container">
      <form className="date-form" onSubmit={handleSubmit}>
        <div className="date-picker">
          <label>
            Start Date:
            <DatePicker
              selected={startDate}
              onChange={(date) => setStartDate(date)}
              dateFormat="yyyy-MM-dd"
              selectsStart
              startDate={startDate}
              endDate={endDate}
              isClearable
              className="custom-datepicker"
            />
          </label>
        </div>
        <div className="date-picker">
          <label>
            End Date:
            <DatePicker
              selected={endDate}
              onChange={(date) => setEndDate(date)}
              dateFormat="yyyy-MM-dd"
              selectsEnd
              className="custom-datepicker"
              startDate={startDate}
              endDate={endDate}
              minDate={startDate}
              isClearable
            />
          </label>
        </div>
        <button class="button-17 " type="submit">
          Fetch Photos
        </button>
      </form>
      <div className="table-container">
        <table className="photo-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Username</th>
              <th>No. of Photos</th>
              <th>Link</th>
            </tr>
          </thead>
          <tbody>
            {data.map((entry, index) => (
              <tr key={index}>
                <td>{entry._id?.date}</td>
                <td>{entry._id?.user}</td>
                <td>{entry?.totalImages}</td>
                <td>
                  <Link
                    to={`/photo-details?date=${entry._id?.date}&user=${entry._id?.user}`}
                    className="table-link"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
