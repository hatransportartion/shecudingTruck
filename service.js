import {
  fetchSHipperReceiverwithRecordIds,
  fetchTableRecords
} from "./airtable.js";

const TABLEID = "tblO5X9igZQEzaWfw";
const VIEW_ID = "viwiCMhtDtFXbaPwg";

const TRUCK_TABLE_ID = "tbldhqN3luB9jqEpV";
const TRUCK_VIEW_ID = "viw7oAQoS4dKkP0te";

const SHIPPER_RECEIVER_TABLE_ID = "tblQ9aV00RCMgLOKr";
const FIELD_FULL_ADDRESS = "Just Address";

/* ---------------- HANDLER ---------------- */
const handleShecduleTrcuk = async (req, res) => {
  try {
    /* -------- FETCH LOADS & TRUCKS -------- */
    const loadRecords = await fetchTableRecords(TABLEID, VIEW_ID);
    const truckRecords = await fetchTableRecords(
      TRUCK_TABLE_ID,
      TRUCK_VIEW_ID
    );

    /* -------- BUILD TRUCK MAP -------- */
    const truckMap = Object.fromEntries(
      truckRecords
        .filter(r => r["Record ID"])
        .map(r => [
          r["Record ID"],
          {
            name: r.Name || "",
            company: r.Company || ""
          }
        ])
    );

    /* -------- COLLECT SHIPPER / RECEIVER IDS -------- */
    const shipperReceiverIds = new Set();

    for (const record of loadRecords) {
      if (Array.isArray(record.Shipper)) {
        record.Shipper.forEach(id => shipperReceiverIds.add(id));
      }
      if (Array.isArray(record.Receiver)) {
        record.Receiver.forEach(id => shipperReceiverIds.add(id));
      }
    }

    /* -------- FETCH SHIPPER / RECEIVER RECORDS -------- */
    const shipperReceiverIdsArray = [...shipperReceiverIds];

    const { recordMap } =
      shipperReceiverIdsArray.length > 0
        ? await fetchSHipperReceiverwithRecordIds(
            SHIPPER_RECEIVER_TABLE_ID,
            shipperReceiverIdsArray
          )
        : { recordMap: {} };

        //console.log("Fetched shipper/receiver records:", recordMap);

    /* -------- BUILD LOAD MAP -------- */
    const loads = {};
          console.log("Processing load records:", loadRecords[10]);
    for (const record of loadRecords) {
      const recordId = record.recordid;
      if (!recordId) continue;

      const shipperId = Array.isArray(record.Shipper)
        ? record.Shipper[0]
        : null;

      const receiverId = Array.isArray(record.Receiver)
        ? record.Receiver[0]
        : null;

      loads[recordId] = {
        loadNumber: record["Load Number"] || "",
        loadStatus: record["Load Status"] || "",

        truck: record.Truck || "",
        trailer: record.Trailer || "",

        puDateTime: record["PU Date/Time"] || "",
        delDateTime: record["Delivery Date/Time"] || "",

        shipper: shipperId ? recordMap.get(shipperId) || "" : "",
        receiver: receiverId ? recordMap.get(receiverId) || "" : "",

        client: record.Client || "",
        load_type: record["Load Type"] || "",
        ship_type: record["Ship Type"] || "",
        receiver_type: record["Receiver Type"] || "",

        samsaraVehicleId: record["Samsara Vehicle ID"] || "",
        trackolapAssetId: record["Asset ID (from Truck)"] || ""
      };
    }

    /* -------- RESPONSE -------- */
    return {
      ok: true,
      data: { loads, truckMap}
    };
  } catch (error) {
    console.log("🚨 Error in handleShecduleTrcuk:", error);
    throw new Error("Internal Server Error ");
  }
};

export { handleShecduleTrcuk };
