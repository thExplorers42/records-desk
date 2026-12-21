// Generated from reading-room.json by scripts/sample-js.mjs. Do not edit.
export default {
 "meta": {
  "generatedBy": "data/scripts/20_make_sample_set.py",
  "source": "City of Chicago FOIA request logs and Chicago Data Portal (data.cityofchicago.org)",
  "terms": "https://www.chicago.gov/city/en/narr/foia/data_disclaimer.html",
  "note": "Request descriptions are verbatim from the City's logs. Requester labels, summaries, contact addresses and received dates are ours. See DATA.md."
 },
 "entries": [
  {
   "id": "hhkd-xvj4",
   "title": "Speed Camera Violations",
   "description": "This dataset reflects the daily volume of violations that have occurred in Children's Safety Zones for each camera. The data reflects violations that occurred from July 1, 2014 until present, minus the most recent 14 days. This data may change due to occasional time lags between the capturing of a potential violation and the processing and determination of a violation. The most recent 14 days are not shown due to revised data being submitted to the City of Chicago. The reported violations are those that have been collected by the camera and radar system and reviewed by two separate City contractors. In some instances, due to the inability the registered owner of the offending vehicle, the violation may not be issued as a citation. However, this dataset contains all violations regardless of whether a citation was issued, which provides an accurate view into the Automated Speed Enforcement Program violations taking place in Children's Safety Zones. More information on the Safety Zone Program can be found here: http://www.cityofchicago.org/city/en/depts/cdot/supp_info/children_s_safetyzoneporgramautomaticspeedenforcement.html. The corresponding dataset for red light camera violations is https://data.cityofchicago.org/id/spqx-js37.",
   "url": "https://data.cityofchicago.org/d/hhkd-xvj4",
   "category": "Transportation",
   "tags": [
    "traffic",
    "public safety",
    "transportation"
   ],
   "columns": [
    {
     "name": "ADDRESS",
     "description": "Address of the location of the speed enforcement camera(s). There may be more than one camera at each address."
    },
    {
     "name": "CAMERA ID",
     "description": "A unique ID associated with the physical camera at each location. There may be more than one camera at a physical address."
    },
    {
     "name": "VIOLATION DATE",
     "description": "The date of when the violations occurred. NOTE: The citation may be issued on a different date."
    },
    {
     "name": "VIOLATIONS",
     "description": "Number of violations for each camera on a particular day."
    },
    {
     "name": "X COORDINATE",
     "description": "The X Coordinate, measured in feet, of the location of the camera. Geocoded using Illinois State Plane East (ESRI:102671)."
    },
    {
     "name": "Y COORDINATE",
     "description": "The Y Coordinate, measured in feet, of the location of the camera. Geocoded using Illinois State Plane East (ESRI:102671)."
    },
    {
     "name": "LATITUDE",
     "description": "The latitude of the physical location of the camera(s) based on the ADDRESS column. Geocoded using the WGS84."
    },
    {
     "name": "LONGITUDE",
     "description": "The longitude of the physical location of the camera(s) based on the ADDRESS column. Geocoded using the WGS84."
    },
    {
     "name": "LOCATION",
     "description": "The coordinates of the camera(s) based on the LATITUDE and LONGITUDE columns. Geocoded using the WGS84."
    }
   ],
   "coverage": {
    "from": 2014,
    "to": null,
    "text": "from July 1, 2014 until present"
   },
   "rowsUpdatedAt": "2026-12-20",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "4i42-qv3h",
   "title": "Speed Camera Locations",
   "description": "This dataset shows the location, first operational date, and approaches of the speed cameras in the City of Chicago. The approach describes the originating direction of travel which is monitored by a speed camera.\n\nTo attempt to make historical versions of this dataset more available, \"Dataset Changelog\" is enabled at the bottom of the main page. We cannot guarantee that the archival records will remain permanently so advise downloading any you think you may want. Some intermediate versions, especially minor changes, may not be visible. The map based on this dataset will not have past versions.",
   "url": "https://data.cityofchicago.org/d/4i42-qv3h",
   "category": "Transportation",
   "tags": [
    "speed cameras",
    "transportation",
    "traffic"
   ],
   "columns": [
    {
     "name": "ID",
     "description": "An internal-only unique ID for the speed camera. This ID will not match any other data source."
    },
    {
     "name": "LOCATION ID",
     "description": "An ID for the speed camera that may match other data sources."
    },
    {
     "name": "ADDRESS",
     "description": ""
    },
    {
     "name": "FIRST APPROACH",
     "description": ""
    },
    {
     "name": "SECOND APPROACH",
     "description": ""
    },
    {
     "name": "GO-LIVE DATE",
     "description": ""
    },
    {
     "name": "LATITUDE",
     "description": ""
    },
    {
     "name": "LONGITUDE",
     "description": ""
    },
    {
     "name": "LOCATION",
     "description": ""
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-11-06",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "spqx-js37",
   "title": "Red Light Camera Violations",
   "description": "This dataset reflects the daily volume of violations created by the City of Chicago Red Light Program for each camera. The data reflects violations that occurred from July 1, 2014 until present, minus the most recent 14 days. This data may change due to occasional time lags between the capturing of a potential violation and the processing and determination of a violation. The most recent 14 days are not shown due to revised data being submitted to the City of Chicago during this period. The reported violations are those that have been collected by the camera system and reviewed by two separate City contractors. In some instances, due to the inability the registered owner of the offending vehicle, the violation may not be issued as a citation. However, this dataset contains all violations regardless of whether a citation was actually issued, which provides an accurate view into the Red Light Program. Because of occasional time lags between the capturing of a potential violation and the processing and determination of a violation, as well as the occasional revision of the determination of a violation, this data may change. More information on the Red Light Program can be found here: http://www.cityofchicago.org/city/en/depts/cdot/supp_info/red-light_cameraenforcement.html. The corresponding dataset for speed camera violations is https://data.cityofchicago.org/id/hhkd-xvj4.",
   "url": "https://data.cityofchicago.org/d/spqx-js37",
   "category": "Transportation",
   "tags": [
    "citations",
    "violations",
    "transportation",
    "public safety",
    "traffic"
   ],
   "columns": [
    {
     "name": "INTERSECTION",
     "description": "Intersection of the location of the red light enforcement camera(s). There may be more than one camera at each intersection."
    },
    {
     "name": "CAMERA ID",
     "description": "A unique ID for each physical camera at an intersection, which may contain more than one camera."
    },
    {
     "name": "ADDRESS",
     "description": "The address of the physical camera (CAMERA ID). The address may be the same for all cameras or different, based on the physical installation of each camera."
    },
    {
     "name": "VIOLATION DATE",
     "description": "The date of when the violations occurred. NOTE: The citation may be issued on a different date."
    },
    {
     "name": "VIOLATIONS",
     "description": "Number of violations for each camera on a particular day."
    },
    {
     "name": "X COORDINATE",
     "description": "The X Coordinate, measured in feet, of the location of the camera. Geocoded using Illinois State Plane East (ESRI:102671)."
    },
    {
     "name": "Y COORDINATE",
     "description": "The Y Coordinate, measured in feet, of the location of the camera. Geocoded using Illinois State Plane East (ESRI:102671)."
    },
    {
     "name": "LATITUDE",
     "description": "The latitude of the physical location of the camera(s) based on the ADDRESS column. Geocoded using the WGS84."
    },
    {
     "name": "LONGITUDE",
     "description": "The longitude of the physical location of the camera(s) based on the ADDRESS column. Geocoded using the WGS84."
    },
    {
     "name": "LOCATION",
     "description": "The coordinates of the camera(s) based on the LATITUDE and LONGITUDE columns. Geocoded using the WGS84."
    }
   ],
   "coverage": {
    "from": 2014,
    "to": null,
    "text": "from July 1, 2014 until present"
   },
   "rowsUpdatedAt": "2026-12-20",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "thvf-6diy",
   "title": "Red Light Camera Locations",
   "description": "This dataset shows the location, first operational date, and approaches of the red light cameras in the City of Chicago. The approach describes the originating direction of travel which is monitored by a red light camera.",
   "url": "https://data.cityofchicago.org/d/thvf-6diy",
   "category": "Transportation",
   "tags": [
    "transportation",
    "red light cameras",
    "traffic"
   ],
   "columns": [
    {
     "name": "INTERSECTION",
     "description": ""
    },
    {
     "name": "FIRST APPROACH",
     "description": ""
    },
    {
     "name": "SECOND APPROACH",
     "description": ""
    },
    {
     "name": "THIRD APPROACH",
     "description": ""
    },
    {
     "name": "GO LIVE DATE",
     "description": ""
    },
    {
     "name": "LATITUDE",
     "description": ""
    },
    {
     "name": "LONGITUDE",
     "description": ""
    },
    {
     "name": "LOCATION",
     "description": ""
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-11-26",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "gc7y-n4xa",
   "title": "Average Daily Traffic Counts",
   "description": "Average Daily Traffic (ADT) counts around the City of Chicago. Data are collected from over 800 traffic and speed enforcement cameras 24/7/365. Traffic counts are a by-product of these cameras that are primarily used for other operational purposes. Data from the cameras are recorded, summarized, and assigned to a street segment through the Chicago Department of Transportation's (CDOT) Advanced Traffic Management System (ATMS). Each vendor uses proprietary algorithms to count vehicles from video and/or radar detection data. The daily count from a camera is assigned to the street segment where the camera is located. If there are multiple cameras on the same street segment, the daily count is the average of the counts from all cameras on the segment. If the camera is at the intersection monitoring all turning movements (e.g., traffic cameras), the counts are appropriately assigned to multiple segments converging at the intersection. Hence, the data are available for more segments than the number of cameras. \n\nEach daily count record in this dataset is the average of the daily count from the last thirty days. The 30-day average is used to normalize exceptional volumes for short periods. Information on each segment is provided with this data. These segments are quarter-mile to half-mile stretches of roadway. Occasionally, counts can be wrong due to unexpected device or field conditions, resulting in inaccurate daily totals for a certain period. When errors are identified, correcti",
   "url": "https://data.cityofchicago.org/d/gc7y-n4xa",
   "category": "Transportation",
   "tags": [
    "traffic",
    "link to article present"
   ],
   "columns": [
    {
     "name": "timestamp",
     "description": "Date associated with the count"
    },
    {
     "name": "segmentid",
     "description": "Identification number for the segment in the Automated Traffic Management System (ATMS)"
    },
    {
     "name": "roadname",
     "description": "Name of the road where the segment is located"
    },
    {
     "name": "direction",
     "description": "Direction of travel along the segment"
    },
    {
     "name": "fromsegment",
     "description": "Intersection where the segment begins"
    },
    {
     "name": "tosegment",
     "description": "Intersection where the segment ends"
    },
    {
     "name": "vehiclecount",
     "description": "Average daily traffic count of vehicles traveling along the segment (30-day average)"
    },
    {
     "name": "startlat",
     "description": "Latitude of the start point of the segment"
    },
    {
     "name": "startlon",
     "description": "Longitude of the start point of the segment"
    },
    {
     "name": "startlocation",
     "description": "Location of the start point of the segment in a format that allows for creation of maps and other geographic operations on this data portal."
    },
    {
     "name": "midpointlat",
     "description": "Latitude of the midpoint of the segment"
    },
    {
     "name": "midpointlon",
     "description": "Longitude of the midpoint of the segment"
    },
    {
     "name": "midpointlocation",
     "description": "Location of the midpoint of the segment in a format that allows for creation of maps and other geographic operations on this data portal."
    },
    {
     "name": "endlat",
     "description": "Latitude of the endpoint of the segment"
    },
    {
     "name": "endlon",
     "description": "Longitude of the endpoint of the segment"
    },
    {
     "name": "endlocation",
     "description": "Location of the endpoint of the segment in a format that allows for creation of maps and other geographic operations on this data portal."
    },
    {
     "name": "recordid",
     "description": "A unique identifier for the row."
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-12-20",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "85ca-t3if",
   "title": "Traffic Crashes - Crashes",
   "description": "Note: As of 5/20/2026 we have added IDOT_CONTROL_NO to the dataset. -- Crash data shows information about each traffic crash on city streets within the City of Chicago limits and under the jurisdiction of Chicago Police Department (CPD). Data are shown as is from the electronic crash reporting system (E-Crash) at CPD, excluding any personally identifiable information. Records are added to the data portal when a crash report is finalized or when amendments are made to an existing report in E-Crash. Data from E-Crash are available for some police districts in 2015, but citywide data are not available until September 2017. About half of all crash reports, mostly minor crashes, are self-reported at the police district by the driver(s) involved and the other half are recorded at the scene by the police officer responding to the crash. Many of the crash parameters, including street condition data, weather condition, and posted speed limits, are recorded by the reporting officer based on best available information at the time, but many of these may disagree with posted information or other assessments on road conditions. If any new or updated information on a crash is received, the reporting officer may amend the crash report at a later time. A traffic crash within the city limits for which CPD is not the responding police agency, typically crashes on interstate highways, freeway ramps, and on local roads along the City boundary, are excluded from this dataset.\n\nAll crashes are reco",
   "url": "https://data.cityofchicago.org/d/85ca-t3if",
   "category": "Transportation",
   "tags": [
    "transportation",
    "public safety",
    "vision zero",
    "traffic crashes"
   ],
   "columns": [
    {
     "name": "CRASH_RECORD_ID",
     "description": "This number can be used to link to the same crash in the Vehicles and People datasets. This number also serves as a unique ID in this dataset."
    },
    {
     "name": "CRASH_DATE_EST_I",
     "description": "Crash date estimated by desk officer or reporting party (only used in cases where crash is reported at police station days after the crash)"
    },
    {
     "name": "CRASH_DATE",
     "description": "Date and time of crash as entered by the reporting officer"
    },
    {
     "name": "POSTED_SPEED_LIMIT",
     "description": "Posted speed limit, as determined by reporting officer"
    },
    {
     "name": "TRAFFIC_CONTROL_DEVICE",
     "description": "Traffic control device present at crash location, as determined by reporting officer"
    },
    {
     "name": "DEVICE_CONDITION",
     "description": "Condition of traffic control device, as determined by reporting officer"
    },
    {
     "name": "WEATHER_CONDITION",
     "description": "Weather condition at time of crash, as determined by reporting officer"
    },
    {
     "name": "LIGHTING_CONDITION",
     "description": "Light condition at time of crash, as determined by reporting officer"
    },
    {
     "name": "FIRST_CRASH_TYPE",
     "description": "Type of first collision in crash"
    },
    {
     "name": "TRAFFICWAY_TYPE",
     "description": "Trafficway type, as determined by reporting officer"
    },
    {
     "name": "LANE_CNT",
     "description": "Total number of through lanes in either direction, excluding turn lanes, as determined by reporting officer (0 = intersection)"
    },
    {
     "name": "ALIGNMENT",
     "description": "Street alignment at crash location, as determined by reporting officer"
    },
    {
     "name": "ROADWAY_SURFACE_COND",
     "description": "Road surface condition, as determined by reporting officer"
    },
    {
     "name": "ROAD_DEFECT",
     "description": "Road defects, as determined by reporting officer"
    },
    {
     "name": "REPORT_TYPE",
     "description": "Administrative report type (at scene, at desk, amended)"
    },
    {
     "name": "CRASH_TYPE",
     "description": "A general severity classification for the crash. Can be either Injury and/or Tow Due to Crash or No Injury / Drive Away"
    },
    {
     "name": "INTERSECTION_RELATED_I",
     "description": "A field observation by the police officer whether an intersection played a role in the crash. Does not represent whether or not the crash occurred within the intersection."
    },
    {
     "name": "NOT_RIGHT_OF_WAY_I",
     "description": "Whether the crash begun or first contact was made outside of the public right-of-way."
    },
    {
     "name": "HIT_AND_RUN_I",
     "description": "Crash did/did not involve a driver who caused the crash and fled the scene without exchanging information and/or rendering aid"
    },
    {
     "name": "DAMAGE",
     "description": "A field observation of estimated damage."
    },
    {
     "name": "DATE_POLICE_NOTIFIED",
     "description": "Calendar date on which police were notified of the crash"
    },
    {
     "name": "PRIM_CONTRIBUTORY_CAUSE",
     "description": "The factor which was most significant in causing the crash, as determined by officer judgment"
    },
    {
     "name": "SEC_CONTRIBUTORY_CAUSE",
     "description": "The factor which was second most significant in causing the crash, as determined by officer judgment"
    },
    {
     "name": "STREET_NO",
     "description": "Street address number of crash location, as determined by reporting officer"
    },
    {
     "name": "STREET_DIRECTION",
     "description": "Street address direction (N,E,S,W) of crash location, as determined by reporting officer"
    },
    {
     "name": "STREET_NAME",
     "description": "Street address name of crash location, as determined by reporting officer"
    },
    {
     "name": "BEAT_OF_OCCURRENCE",
     "description": "Chicago Police Department Beat ID. Boundaries available at https://data.cityofchicago.org/d/aerh-rz74"
    },
    {
     "name": "PHOTOS_TAKEN_I",
     "description": "Whether the Chicago Police Department took photos at the location of the crash"
    },
    {
     "name": "STATEMENTS_TAKEN_I",
     "description": "Whether statements were taken from unit(s) involved in crash"
    },
    {
     "name": "DOORING_I",
     "description": "Whether crash involved a motor vehicle occupant opening a door into the travel path of a bicyclist, causing a crash"
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-12-20",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "gzaz-isa6",
   "title": "Traffic Crashes - Vision Zero Chicago Traffic Fatalities",
   "description": "Traffic fatalities within the City of Chicago that are included in Vision Zero Chicago (VZC) statistics. Vision Zero is Chicago’s commitment to eliminating fatalities and serious injuries from traffic crashes. The VZC Traffic Fatality List is compiled by the Chicago Department of Transportation (CDOT) after monthly reviews of fatal traffic crash information provided by Chicago Police Department’s Major Accident Investigation Unit (MAIU).\n\nCDOT uses a standardized process – sometimes differing from other sources and everyday use of the term -- to determine whether a death is a “traffic fatality.” Therefore, the traffic fatalities included in this list may differ from the fatal crashes reported in the full Traffic Crashes dataset (https://data.cityofchicago.org/d/85ca-t3if).\n\nOfficial traffic crash data are published by the Illinois Department of Transportation (IDOT) on an annual basis. This VZC Traffic Fatality List is updated monthly. Once IDOT publishes its crash data for a year, this dataset is edited to reflect IDOT’s findings. \n\nVZC Traffic Fatalities can be linked with other traffic crash datasets using the “Person_ID” field.\n\nState of Illinois considers a “traffic fatality” as any death caused by a traffic crash involving a motor vehicle, within 30 days of the crash. Fatalities that meet this definition are included in this VZC Traffic Fatality List unless excluded by any criteria below. There may be records in this dataset that do not appear as fatalities in the other",
   "url": "https://data.cityofchicago.org/d/gzaz-isa6",
   "category": "Transportation",
   "tags": [
    "transportation",
    "vision zero",
    "traffic crashes",
    "public safety"
   ],
   "columns": [
    {
     "name": "Person_ID",
     "description": "Unique ID linking this record to the PERSON table in eCrash"
    },
    {
     "name": "Crash_Date",
     "description": "Date and time of crash on police report"
    },
    {
     "name": "Crash_Location",
     "description": "Estimated address of crash based on crash report"
    },
    {
     "name": "Victim",
     "description": "Activity classification of victim: CYCLIST / DRIVER / MOTORCYCLIST / PASSENGER / PEDESTRIAN"
    },
    {
     "name": "Crash_Circumstances",
     "description": "Brief description of the circumstances involved in the fatal crash. This column was added in 2024."
    },
    {
     "name": "Longitude",
     "description": "Longitude"
    },
    {
     "name": "Latitude",
     "description": "Latitude"
    },
    {
     "name": "Location",
     "description": "The crash location in a format that allows for mapping and other geographic analysis."
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-12-02",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "ygr5-vcbg",
   "title": "Towed Vehicles",
   "description": "This dataset displays location for vehicles that have been towed and impounded by the City of Chicago within the last 90 days. Illegally parked vehicles, abandoned vehicles and vehicles used for illegal activities may be towed by the Chicago Police Department, the Department of Streets and Sanitation, the Department of Revenue, Aviation and the office of the City Clerk. After a tow request is issued, an inventory number is assigned by the Department of Streets and Sanitation and a truck is dispatched to tow the requested vehicle to a City auto pound. Disclaimer: This dataset includes vehicles towed or relocated by the City of Chicago; it does not include vehicles towed by a private towing company. \r\n\nBackground Information: \r\nAuto Pound Locations (http://j.mp/kG5sgF).\r\nTow Process Overview (http://j.mp/lfBOEP).\r\nCommon Towing Questions (http://j.mp/imFYlp).\r\nParking and Standing Violations (http://j.mp/ifW8Uj).\r\nRelated Applications: Find Your Vehicle (http://j.mp/lWn0S7).",
   "url": "https://data.cityofchicago.org/d/ygr5-vcbg",
   "category": "Transportation",
   "tags": [
    "vehicles",
    "streets",
    "towing"
   ],
   "columns": [
    {
     "name": "Tow Date",
     "description": ""
    },
    {
     "name": "Make",
     "description": ""
    },
    {
     "name": "Style",
     "description": ""
    },
    {
     "name": "Model",
     "description": ""
    },
    {
     "name": "Color",
     "description": ""
    },
    {
     "name": "Plate",
     "description": ""
    },
    {
     "name": "State",
     "description": ""
    },
    {
     "name": "Towed to Address",
     "description": ""
    },
    {
     "name": "Tow Facility Phone",
     "description": ""
    },
    {
     "name": "Inventory Number",
     "description": ""
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-12-20",
   "publisher": "Chicago Police Department",
   "licence": "Chicago Data Portal Terms of Use"
  },
  {
   "id": "5k2z-suxx",
   "title": "Relocated Vehicles",
   "description": "This dataset presents current and former locations of vehicles that have been relocated by the City of Chicago within the last 90 days. Vehicles may be relocated, but not impounded, due to inoperability, accident, severe weather, special events, construction or other work being performed in a thoroughfare where the vehicle was previously located.",
   "url": "https://data.cityofchicago.org/d/5k2z-suxx",
   "category": "Transportation",
   "tags": [
    "vehicles",
    "streets"
   ],
   "columns": [
    {
     "name": "Relocated Date",
     "description": ""
    },
    {
     "name": "Make",
     "description": ""
    },
    {
     "name": "Color",
     "description": ""
    },
    {
     "name": "Plate",
     "description": ""
    },
    {
     "name": "State",
     "description": ""
    },
    {
     "name": "Relocated From Address Number",
     "description": ""
    },
    {
     "name": "Relocated From Street Direction",
     "description": ""
    },
    {
     "name": "Relocated From Street Name",
     "description": ""
    },
    {
     "name": "Relocated From Suffix",
     "description": ""
    },
    {
     "name": "Relocated To Address Number",
     "description": ""
    },
    {
     "name": "Relocated To Direction",
     "description": ""
    },
    {
     "name": "Relocated To Street Name",
     "description": ""
    },
    {
     "name": "Relocated To Suffix",
     "description": ""
    },
    {
     "name": "Relocated Reason",
     "description": ""
    },
    {
     "name": "Service Request Number",
     "description": ""
    },
    {
     "name": "Relocated From X Coordinate",
     "description": "The x coordinate of the location from which the vehicle was relocated, in State Plane Illinois East NAD 1983 projection."
    },
    {
     "name": "Relocated From Y Coordinate",
     "description": "The y coordinate of the location from which the vehicle was relocated, in State Plane Illinois East NAD 1983 projection."
    },
    {
     "name": "Relocated From Latitude",
     "description": "The latitude of the location from which the vehicle was relocated."
    },
    {
     "name": "Relocated From Longitude",
     "description": "The longitude of the location from which the vehicle was relocated"
    },
    {
     "name": "Relocated From Location",
     "description": "The location from which the vehicle was relocated in a special format that allows for mapping on this data portal."
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-12-20",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "rsxa-ify5",
   "title": "Contracts",
   "description": "Contracts and modifications awarded by the City of Chicago since 1993. This data is currently maintained in the City’s Financial Management and Purchasing System (FMPS), which is used throughout the City for contract management and payment. \r\nLegacy System Records: Purchase Order/Contract Numbers that begin with alpha characters identify records imported from legacy systems. Records with a null value in the Contract Type field were imported from legacy systems. \r\n\"Comptroller-Other\" Contract Type: Some records where the Contract Type is \"COMPTROLLER-OTHER\" are ordinance-based agreements and may have start dates earlier than 1993. \r\nDepends Upon Requirements Contracts: If the contract Award Amount is $0, the contract is not cancelled, and the contract is a blanket contract, then the contract award total Depends Upon Requirements. A Depends Upon Requirements contract is an indefinite quantities contract in which the City places orders as needed and the vendor is not guaranteed any particular contract award amount. \r\n\nBlanket vs. Standard Contracts: Only blanket contracts (contracts for repeated purchases) have FMPS end dates. Standard contracts (for example, construction contracts) terminate upon completion and acceptance of all deliverables. These dates are tracked outside of FMPS. \r\n\nNegative Modifications: Some contracts are modified to delete scope and money from a contract. These reductions are indicated by negative numbers in the Award Amount field of this dataset. \r\n\nDat",
   "url": "https://data.cityofchicago.org/d/rsxa-ify5",
   "category": "Administration & Finance",
   "tags": [
    "contracts",
    "procurement"
   ],
   "columns": [
    {
     "name": "Purchase Order Description",
     "description": ""
    },
    {
     "name": "Purchase Order (Contract) Number",
     "description": ""
    },
    {
     "name": "Revision Number",
     "description": ""
    },
    {
     "name": "Specification Number",
     "description": ""
    },
    {
     "name": "Contract Type",
     "description": ""
    },
    {
     "name": "Start Date",
     "description": ""
    },
    {
     "name": "End Date",
     "description": ""
    },
    {
     "name": "Approval Date",
     "description": ""
    },
    {
     "name": "Department",
     "description": ""
    },
    {
     "name": "Vendor Name",
     "description": ""
    },
    {
     "name": "Vendor ID",
     "description": ""
    },
    {
     "name": "Address 1",
     "description": ""
    },
    {
     "name": "Address 2",
     "description": ""
    },
    {
     "name": "City",
     "description": ""
    },
    {
     "name": "State",
     "description": ""
    },
    {
     "name": "Zip",
     "description": ""
    },
    {
     "name": "Award Amount",
     "description": ""
    },
    {
     "name": "Procurement Type",
     "description": ""
    },
    {
     "name": "Contract PDF",
     "description": "A link to the online PDF copy of the contract"
    }
   ],
   "coverage": {
    "from": 1993,
    "to": null,
    "text": "1993 to present"
   },
   "rowsUpdatedAt": "2026-12-20",
   "publisher": "City of Chicago",
   "licence": "Chicago Data Portal Terms of Use"
  },
  {
   "id": "s4vu-giwb",
   "title": "Payments",
   "description": "All vendor payments made by the City of Chicago from 1996 to present. Payments from 1996 through 2002 have been rolled-up and appear as \"2002.\" Total payment information is summarized for each vendor and contract number for data older than two years. These data are extracted from the City’s Vendor, Contract, and Payment Search.\r\n\nTime Period: 1996 to present.\r\n\nFrequency: Data is updated daily.\r\n\nRelated Applications: City of Chicago Vendor, Contract, and Payments Search (http://webapps.cityofchicago.org/VCSearchWeb/org/cityofchicago/vcsearch/controller/payments/begin.do?agencyId=city).",
   "url": "https://data.cityofchicago.org/d/s4vu-giwb",
   "category": "Administration & Finance",
   "tags": [
    "payments",
    "vendors"
   ],
   "columns": [
    {
     "name": "VOUCHER NUMBER",
     "description": ""
    },
    {
     "name": "AMOUNT",
     "description": ""
    },
    {
     "name": "CHECK DATE",
     "description": ""
    },
    {
     "name": "DEPARTMENT NAME",
     "description": ""
    },
    {
     "name": "CONTRACT NUMBER",
     "description": "DV indicates Direct Voucher. Direct Vouchers are used to pay for miscellaneous products and services that are not associated with a signed contract between the City and the Payee. Examples include debt service, utilities, third party payrol"
    },
    {
     "name": "VENDOR NAME",
     "description": ""
    }
   ],
   "coverage": {
    "from": 1996,
    "to": null,
    "text": "from 1996 to present"
   },
   "rowsUpdatedAt": "2026-12-20",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "4ijn-s7e5",
   "title": "Food Inspections",
   "description": "This information is derived from inspections of restaurants and other food establishments in Chicago from January 1, 2010 to the present. Inspections are performed by staff from the Chicago Department of Public Health’s Food Protection Program using a standardized procedure. The results of the inspection are inputted into a database, then reviewed and approved by a State of Illinois Licensed Environmental Health Practitioner (LEHP). For descriptions of the data elements included in this set, please click here.\n\nNote about 7/1/2018 change to food inspection procedures that affects the data in this dataset: http://bit.ly/2yWd2JB\n\nDisclaimer: Attempts have been made to minimize any and all duplicate inspection reports. However, the dataset may still contain such duplicates and the appropriate precautions should be exercised when viewing or analyzing these data. The result of the inspections (pass, pass with conditions or fail) as well as the violations noted are based on the findings identified and reported by the inspector at the time of the inspection, and may not reflect the findings noted at other times. For more information about Food Inspections, go to https://www.chicago.gov/city/en/depts/cdph/provdrs/food_safety.html.",
   "url": "https://data.cityofchicago.org/d/4ijn-s7e5",
   "category": "Health & Human Services",
   "tags": [
    "food",
    "inspections"
   ],
   "columns": [
    {
     "name": "Inspection ID",
     "description": ""
    },
    {
     "name": "DBA Name",
     "description": "Doing Business As"
    },
    {
     "name": "AKA Name",
     "description": "Also Known As"
    },
    {
     "name": "License #",
     "description": ""
    },
    {
     "name": "Facility Type",
     "description": ""
    },
    {
     "name": "Risk",
     "description": ""
    },
    {
     "name": "Address",
     "description": ""
    },
    {
     "name": "City",
     "description": ""
    },
    {
     "name": "State",
     "description": ""
    },
    {
     "name": "Zip",
     "description": ""
    },
    {
     "name": "Inspection Date",
     "description": ""
    },
    {
     "name": "Inspection Type",
     "description": ""
    },
    {
     "name": "Results",
     "description": ""
    },
    {
     "name": "Violations",
     "description": ""
    },
    {
     "name": "Latitude",
     "description": ""
    },
    {
     "name": "Longitude",
     "description": ""
    },
    {
     "name": "Location",
     "description": ""
    }
   ],
   "coverage": {
    "from": 2010,
    "to": null,
    "text": "from January 1, 2010 to the present"
   },
   "rowsUpdatedAt": "2026-12-20",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "ydr8-5enu",
   "title": "Building Permits",
   "description": "Building permits issued by the City of Chicago from 2006 to the present, excluding permits that have been voided or revoked after issuance. Most types of permits are issued subject to payment of the applicable permit fee. Work under a permit may not begin until the applicable permit fee is paid. \n\nFor more information about building permits, see http://www.chicago.gov/permit.",
   "url": "https://data.cityofchicago.org/d/ydr8-5enu",
   "category": "Buildings",
   "tags": [
    "permits",
    "buildings"
   ],
   "columns": [
    {
     "name": "ID",
     "description": "Unique database record identifier"
    },
    {
     "name": "PERMIT#",
     "description": "Tracking number assigned at beginning of permit application process"
    },
    {
     "name": "PERMIT_STATUS",
     "description": "Current status of permit (not available for all permit types)."
    },
    {
     "name": "PERMIT_MILESTONE",
     "description": "Current milestone of permit (not available for all permit types)."
    },
    {
     "name": "PERMIT_TYPE",
     "description": "Type of permit"
    },
    {
     "name": "REVIEW_TYPE",
     "description": "Process used to review permit application"
    },
    {
     "name": "APPLICATION_START_DATE",
     "description": "Date when City began reviewing permit application"
    },
    {
     "name": "ISSUE_DATE",
     "description": "For most permit types, date when City determined permit was ready to issue, subject to payment of permit fees; For Express Permit Program, date when permit issued based on full payment of applicable permit fee"
    },
    {
     "name": "PROCESSING_TIME",
     "description": "Number of days between APPLICATION_START_DATE and ISSUE_DATE"
    },
    {
     "name": "STREET_NUMBER",
     "description": "Address number - for buildings with address ranges, primary address is used"
    },
    {
     "name": "STREET_DIRECTION",
     "description": "Street direction"
    },
    {
     "name": "STREET_NAME",
     "description": "Street name"
    },
    {
     "name": "WORK_TYPE",
     "description": "Classification of activity authorized by permit (not available for all permit types)."
    },
    {
     "name": "WORK_DESCRIPTION",
     "description": "Description of work authorized by the permit"
    },
    {
     "name": "PERMIT_CONDITION",
     "description": "Conditions or comments added by reviewing department(s)"
    },
    {
     "name": "RESIDENTIAL_UNIT_CHANGE",
     "description": "The net change in residential units as a result of the permit."
    },
    {
     "name": "BUILDING_FEE_PAID",
     "description": "Amount of building permit fees received"
    },
    {
     "name": "ZONING_FEE_PAID",
     "description": "Amount of zoning review fees received"
    },
    {
     "name": "OTHER_FEE_PAID",
     "description": "Amount of other permit-related fees received"
    },
    {
     "name": "SUBTOTAL_PAID",
     "description": "Sum of BUILDING_FEE_PAID, ZONING_FEE_PAID and OTHER_FEE_PAID"
    },
    {
     "name": "BUILDING_FEE_UNPAID",
     "description": "Amount of building permit fees due"
    },
    {
     "name": "ZONING_FEE_UNPAID",
     "description": "Amount of zoning review fees due"
    },
    {
     "name": "OTHER_FEE_UNPAID",
     "description": "Amount of other permit-related fees due"
    },
    {
     "name": "SUBTOTAL_UNPAID",
     "description": "Sum of BUILDING_FEE_UNPAID, ZONING_FEE_UNPAID and OTHER_FEE_UNPAID"
    },
    {
     "name": "BUILDING_FEE_WAIVED",
     "description": "Amount of building permit fees waived"
    },
    {
     "name": "BUILDING_FEE_SUBTOTAL",
     "description": "Sum of BUILDING_FEE_PAID, BUILDING_FEE_UNPAID and BUILDING_FEE_WAIVED"
    },
    {
     "name": "ZONING_FEE_SUBTOTAL",
     "description": "Sum of ZONING_FEE_PAID, ZONING _FEE_UNPAID and ZONING _FEE_WAIVED"
    },
    {
     "name": "OTHER_FEE_SUBTOTAL",
     "description": "Sum of OTHER_FEE_PAID, OTHER _FEE_UNPAID and OTHER _FEE_WAIVED"
    },
    {
     "name": "ZONING_FEE_WAIVED",
     "description": "Amount of zoning review fees waived"
    },
    {
     "name": "OTHER_FEE_WAIVED",
     "description": "Amount of other permit-related fees waived"
    }
   ],
   "coverage": {
    "from": 2006,
    "to": null,
    "text": "from 2006 to the present"
   },
   "rowsUpdatedAt": "2026-12-19",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "r5kz-chrr",
   "title": "Business Licenses",
   "description": "NOTE, 9/25/2025 - We have populated the Address column for additional records.\n\nBusiness licenses issued by the Department of Business Affairs and Consumer Protection in the City of Chicago from 2002 to the present. This dataset contains a large number of records/rows of data and may not be viewed in full in Microsoft Excel. Therefore, when downloading the file, select CSV from the Export menu. Open the file in an ASCII text editor, such as Notepad or Wordpad, to view and search. \n\nData fields requiring description are detailed below. \n\nAPPLICATION TYPE: ‘ISSUE’ is the record associated with the initial license application. ‘RENEW’ is a subsequent renewal record. All renewal records are created with a term start date and term expiration date. ‘C_LOC’ is a change of location record. It means the business moved. ‘C_CAPA’ is a change of capacity record. Only a few license types may file this type of application. ‘C_EXPA’ only applies to businesses that have liquor licenses. It means the business location expanded. 'C_SBA' is a change of business activity record. It means that a new business activity was added or an existing business activity was marked as expired.\n\nLICENSE STATUS: ‘AAI’ means the license was issued. ‘AAC’ means the license was cancelled during its term. ‘REV’ means the license was revoked. 'REA' means the license revocation has been appealed.\n\nLICENSE STATUS CHANGE DATE: This date corresponds to the date a license was cancelled (AAC), revoked (REV) or appealed (",
   "url": "https://data.cityofchicago.org/d/r5kz-chrr",
   "category": "Community & Economic Development",
   "tags": [
    "business",
    "licenses"
   ],
   "columns": [
    {
     "name": "ID",
     "description": "A calculated ID for each record."
    },
    {
     "name": "LICENSE ID",
     "description": "An internal database ID for each record. Each license can have multiple records as it goes through renewals and other transactions. See the LICENSE NUMBER field for the number generally known to the public and used in most other data source"
    },
    {
     "name": "ACCOUNT NUMBER",
     "description": "The account number of the business owner, which will stay consistent across that owner's licenses and can be used to find the owner in the Business Owners dataset."
    },
    {
     "name": "SITE NUMBER",
     "description": "An internal database ID indicating the location of this licensed business to account for business owners with more than one location."
    },
    {
     "name": "LEGAL NAME",
     "description": ""
    },
    {
     "name": "DOING BUSINESS AS NAME",
     "description": ""
    },
    {
     "name": "ADDRESS",
     "description": ""
    },
    {
     "name": "CITY",
     "description": ""
    },
    {
     "name": "STATE",
     "description": ""
    },
    {
     "name": "ZIP CODE",
     "description": ""
    },
    {
     "name": "WARD",
     "description": "The ward where the business is located."
    },
    {
     "name": "PRECINCT",
     "description": "The precinct within the ward where the business is located. Note the the same precinct numbers exist in multiple wards."
    },
    {
     "name": "WARD PRECINCT",
     "description": "The ward and precinct where the business is located. This column can be used to filter by precinct more easily across multiple wards."
    },
    {
     "name": "POLICE DISTRICT",
     "description": ""
    },
    {
     "name": "COMMUNITY AREA",
     "description": "Community Area Number"
    },
    {
     "name": "COMMUNITY AREA NAME",
     "description": "Community Area Name"
    },
    {
     "name": "NEIGHBORHOOD",
     "description": ""
    },
    {
     "name": "LICENSE CODE",
     "description": "A code for the type of license. Each code value corresponds to a specific LICENSE DESCRIPTION value."
    },
    {
     "name": "LICENSE DESCRIPTION",
     "description": ""
    },
    {
     "name": "BUSINESS ACTIVITY ID",
     "description": "A code for the business activity. Each ID value corresponds to a specific BUSINESS ACTIVITY value."
    },
    {
     "name": "BUSINESS ACTIVITY",
     "description": ""
    },
    {
     "name": "LICENSE NUMBER",
     "description": "The license number known to the public and generally used in other data sources that refer to the license. This is the field most users will want for most purposes. Each license has a single license number that stays consistent throughout t"
    },
    {
     "name": "APPLICATION TYPE",
     "description": ""
    },
    {
     "name": "APPLICATION CREATED DATE",
     "description": "The date the business license application was created. RENEW type records do not have an application."
    },
    {
     "name": "APPLICATION REQUIREMENTS COMPLETE",
     "description": "For all application types except RENEW, this is the date all required application documents were received. For RENEW type records, this is the date the record was created."
    },
    {
     "name": "PAYMENT DATE",
     "description": ""
    },
    {
     "name": "CONDITIONAL APPROVAL",
     "description": "This pertains to applications that contain liquor licenses. Customers may request a conditional approval prior to building out the space."
    },
    {
     "name": "LICENSE TERM START DATE",
     "description": ""
    },
    {
     "name": "LICENSE TERM EXPIRATION DATE",
     "description": ""
    },
    {
     "name": "LICENSE APPROVED FOR ISSUANCE",
     "description": "This is the date the license was ready for issuance. Licenses may not be issued if the customer owes debt to the City."
    }
   ],
   "coverage": {
    "from": 2002,
    "to": null,
    "text": "from 2002 to the present"
   },
   "rowsUpdatedAt": "2026-12-20",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "v6vf-nfxy",
   "title": "311 Service Requests",
   "description": "311 Service Requests received by the City of Chicago. This dataset includes requests created after the launch of the new 311 system on 12/18/2018 and some records from the previous system, indicated in the LEGACY_RECORD column.\r\n\nFor purposes of all columns indicating geographic areas or locations, please note that requests of the type 311 INFORMATION ONLY CALL often are entered with the address of the City's 311 Center.",
   "url": "https://data.cityofchicago.org/d/v6vf-nfxy",
   "category": "Service Requests",
   "tags": [
    "service requests",
    "311"
   ],
   "columns": [
    {
     "name": "SR_NUMBER",
     "description": ""
    },
    {
     "name": "SR_TYPE",
     "description": ""
    },
    {
     "name": "SR_SHORT_CODE",
     "description": "An internal code corresponding to the Service Request Type. This code allows for searching and filtering more easily than using the full SR_TYPE value."
    },
    {
     "name": "CREATED_DEPARTMENT",
     "description": "The department, if any, that created the service request."
    },
    {
     "name": "OWNER_DEPARTMENT",
     "description": "The department with initial responsibility for the service request."
    },
    {
     "name": "STATUS",
     "description": ""
    },
    {
     "name": "ORIGIN",
     "description": "How the request was opened. Some values, such as Generated In House and Mass Entry result from the City's own operations."
    },
    {
     "name": "CREATED_DATE",
     "description": ""
    },
    {
     "name": "LAST_MODIFIED_DATE",
     "description": ""
    },
    {
     "name": "CLOSED_DATE",
     "description": ""
    },
    {
     "name": "STREET_ADDRESS",
     "description": ""
    },
    {
     "name": "CITY",
     "description": ""
    },
    {
     "name": "STATE",
     "description": ""
    },
    {
     "name": "ZIP_CODE",
     "description": ""
    },
    {
     "name": "STREET_NUMBER",
     "description": ""
    },
    {
     "name": "STREET_DIRECTION",
     "description": ""
    },
    {
     "name": "STREET_NAME",
     "description": ""
    },
    {
     "name": "STREET_TYPE",
     "description": ""
    },
    {
     "name": "DUPLICATE",
     "description": "Is this request a duplicate of another request?"
    },
    {
     "name": "LEGACY_RECORD",
     "description": "Did this request originate in the previous 311 system?"
    },
    {
     "name": "LEGACY_SR_NUMBER",
     "description": "If this request originated in the previous 311 system, the original Service Request Number."
    },
    {
     "name": "PARENT_SR_NUMBER",
     "description": "Parent Service Request of the record if applicable. If the current Service Request record has been identified as a duplicate request, the record will be created as a child of the original request."
    },
    {
     "name": "COMMUNITY_AREA",
     "description": ""
    },
    {
     "name": "WARD",
     "description": ""
    },
    {
     "name": "ELECTRICAL_DISTRICT",
     "description": ""
    },
    {
     "name": "ELECTRICITY_GRID",
     "description": ""
    },
    {
     "name": "POLICE_SECTOR",
     "description": ""
    },
    {
     "name": "POLICE_DISTRICT",
     "description": ""
    },
    {
     "name": "POLICE_BEAT",
     "description": ""
    },
    {
     "name": "PRECINCT",
     "description": ""
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-12-20",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "y93d-d9e3",
   "title": "Debarred Firms and Individuals",
   "description": "Entities, individuals or both are subject to debarment. The following list provides info regarding entities or individuals, date of debarment, length of debarment and cause. Lifetime debarment pertains to individuals, permanent pertains to entities. In addition, this list also identifies individuals and entities that are ineligible to do business with the City pursuant to Section 1-23-020 of the Municipal Code, and Building Code Scofflaws ineligible to do business with the City pursuant to Section 2-92-416 of the Municipal Code.",
   "url": "https://data.cityofchicago.org/d/y93d-d9e3",
   "category": "Administration & Finance",
   "tags": [
    "procurement",
    "vendors"
   ],
   "columns": [
    {
     "name": "ENTITY/INDIVIDUAL",
     "description": ""
    },
    {
     "name": "STREET ADDRESS",
     "description": ""
    },
    {
     "name": "CITY",
     "description": ""
    },
    {
     "name": "STATE",
     "description": ""
    },
    {
     "name": "ZIP CODE",
     "description": ""
    },
    {
     "name": "DEBARMENT DATE",
     "description": ""
    },
    {
     "name": "LENGTH OF DEBARMENT",
     "description": "For periods less than lifetime, this column shows years."
    },
    {
     "name": "REASON",
     "description": ""
    },
    {
     "name": "TYPE",
     "description": ""
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-10-08",
   "publisher": "City of Chicago",
   "licence": "Chicago Data Portal Terms of Use"
  },
  {
   "id": "xgse-8eg7",
   "title": "Special Events",
   "description": "Upcoming events in Chicago. This dataset is used by the Office of Emergency Management and Communications and other City of Chicago departments and primarily focuses on those events with needs related to traffic management, public safety, and similar issues. We hope others will also find it useful but please note that it is designed for that primary purpose and may change as needed to support that purpose.\n\nOther datasets that relate to events include these.",
   "url": "https://data.cityofchicago.org/d/xgse-8eg7",
   "category": "Events",
   "tags": [
    "events"
   ],
   "columns": [
    {
     "name": "Date",
     "description": "The date of the event. For multi-day events, there will be a record for each day."
    },
    {
     "name": "Venue",
     "description": "The name, if any, of the event venue."
    },
    {
     "name": "Venue Address",
     "description": ""
    },
    {
     "name": "Event Type",
     "description": "The standard event type category, if any, that applies to the event."
    },
    {
     "name": "Event Details",
     "description": ""
    },
    {
     "name": "Start Time",
     "description": "The start time of the event, in CST (UTC-6) or CDT (UTC-5), depending on time of year."
    },
    {
     "name": "Ward",
     "description": "The City Council district."
    },
    {
     "name": "Location",
     "description": "The location of the Venue Address in a format that allows for creation of maps and other geographic operations on this data portal."
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-01-08",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "msrk-w9ih",
   "title": "Cooling Centers",
   "description": "Cooling Centers offer residents air-conditioned refuge from oppressive summer heat. The City of Chicago’s cooling center network is made up of facilities operated by Department of Family & Support Services, Chicago Public Libraries, Chicago Park District, Chicago Police Department, and City Colleges of Chicago. Some facilities are activated only during periods of extreme heat or when conditions warrant. Please note that holidays may impact operating hours for certain facilities. You may call 3-1-1 to confirm the currently operating cooling centers. \n\nFor more information on Park District cooling resources, including pools, beaches, water playgrounds, and water spray features, please visit: www.chicagoparkdistrict.com/cooling-centers.",
   "url": "https://data.cityofchicago.org/d/msrk-w9ih",
   "category": "Health & Human Services",
   "tags": [
    "cooling centers",
    "sustainability"
   ],
   "columns": [
    {
     "name": "SITE TYPE",
     "description": ""
    },
    {
     "name": "SITE NAME",
     "description": ""
    },
    {
     "name": "HOURS OF OPERATION",
     "description": ""
    },
    {
     "name": "ADDRESS",
     "description": ""
    },
    {
     "name": "CITY",
     "description": ""
    },
    {
     "name": "STATE",
     "description": ""
    },
    {
     "name": "ZIP",
     "description": ""
    },
    {
     "name": "PHONE",
     "description": ""
    },
    {
     "name": "LOCATION",
     "description": ""
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-07-24",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "hvv9-38ut",
   "title": "Bike Routes",
   "description": "Bike routes in Chicago.\n\nThis dataset is in a format for spatial datasets that is inherently tabular but allows for a map as a derived view. Please click the indicated link below for such a map. \n\nTo export the data in either tabular or geographic format, please use the Export button on this dataset.",
   "url": "https://data.cityofchicago.org/d/hvv9-38ut",
   "category": "Transportation",
   "tags": [
    "bicycling",
    "gis",
    "shapefiles",
    "sustainability",
    "geo_layer"
   ],
   "columns": [
    {
     "name": "the_geom",
     "description": ""
    },
    {
     "name": "STREET",
     "description": ""
    },
    {
     "name": "ST_NAME",
     "description": ""
    },
    {
     "name": "ONEWAY_DIR",
     "description": ""
    },
    {
     "name": "F_STREET",
     "description": ""
    },
    {
     "name": "T_STREET",
     "description": ""
    },
    {
     "name": "DISPLAYROU",
     "description": ""
    },
    {
     "name": "MI_CTRLINE",
     "description": ""
    },
    {
     "name": "BR_ONEWAY",
     "description": ""
    },
    {
     "name": "BR_OW_DIR",
     "description": ""
    },
    {
     "name": "CONTRAFLOW",
     "description": ""
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2025-12-16",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "zidz-sdfj",
   "title": "Landmark Districts",
   "description": "This dataset is a list of Chicago Landmark Districts designated by City Council upon recommendation of the Commission on Chicago Landmarks. It contains the name of each Chicago Landmark District along with the date of its designation. Additional information about each Chicago Landmark District, including district maps, is available on the Chicago Landmarks home page at http://j.mp/lRJVnh. Districts which have been proposed for landmark designation by the Commission on Chicago Landmarks and remain under consideration are not included. This information is for illustrative purposes only; the legal boundaries are as identified by the respective landmark designation ordinances. A data set containing Individual Chicago Landmarks is available separately. Go to http://j.mp/m7t5nB to access the related GIS layer files. You will need compression software and special software, such as ESRI ArcGIS, to use the GIS files.",
   "url": "https://data.cityofchicago.org/d/zidz-sdfj",
   "category": "Historic Preservation",
   "tags": [
    "landmarks",
    "tourism",
    "gis"
   ],
   "columns": [
    {
     "name": "DISTRICT NAME",
     "description": ""
    },
    {
     "name": "DESIGNATION DATE",
     "description": ""
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2011-08-21",
   "publisher": "City of Chicago",
   "licence": "Chicago Data Portal Terms of Use"
  },
  {
   "id": "ajtu-isnz",
   "title": "Taxi Trips (2024-)",
   "description": "Taxi trips, starting January 2024, reported to the City of Chicago in its role as a regulatory agency. To protect privacy but allow for aggregate analyses, the Taxi ID is consistent for any given taxi medallion number but does not show the number, Census Tracts are suppressed in some cases, and times are rounded to the nearest 15 minutes. For earlier trips, see the link in the Featured Content section below.\r\n\nDue to the data reporting process, not all trips are reported but the City believes that most are.",
   "url": "https://data.cityofchicago.org/d/ajtu-isnz",
   "category": "Transportation",
   "tags": [
    "taxis",
    "transportation"
   ],
   "columns": [
    {
     "name": "Trip ID",
     "description": "A unique identifier for the trip."
    },
    {
     "name": "Taxi ID",
     "description": "A unique identifier for the taxi."
    },
    {
     "name": "Trip Start Timestamp",
     "description": "When the trip started, rounded to the nearest 15 minutes."
    },
    {
     "name": "Trip End Timestamp",
     "description": "When the trip ended, rounded to the nearest 15 minutes."
    },
    {
     "name": "Trip Seconds",
     "description": "Time of the trip in seconds."
    },
    {
     "name": "Trip Miles",
     "description": "Distance of the trip in miles."
    },
    {
     "name": "Pickup Census Tract",
     "description": "The Census Tract where the trip began. For privacy, this Census Tract is not shown for some trips. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Dropoff Census Tract",
     "description": "The Census Tract where the trip ended. For privacy, this Census Tract is not shown for some trips. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Pickup Community Area",
     "description": "The Community Area where the trip began. This column will be blank for locations outside Chicago."
    },
    {
     "name": "Dropoff Community Area",
     "description": "The Community Area where the trip ended. This column will be blank for locations outside Chicago."
    },
    {
     "name": "Fare",
     "description": "The fare for the trip."
    },
    {
     "name": "Tips",
     "description": "The tip for the trip. Cash tips generally will not be recorded."
    },
    {
     "name": "Tolls",
     "description": "The tolls for the trip."
    },
    {
     "name": "Extras",
     "description": "Extra charges for the trip."
    },
    {
     "name": "Trip Total",
     "description": "Total cost of the trip, the total of the previous columns."
    },
    {
     "name": "Payment Type",
     "description": "Type of payment for the trip."
    },
    {
     "name": "Company",
     "description": "The taxi company."
    },
    {
     "name": "Pickup Centroid Latitude",
     "description": "The latitude of the center of the pickup census tract or the community area if the census tract has been hidden for privacy. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Pickup Centroid Longitude",
     "description": "The longitude of the center of the pickup census tract or the community area if the census tract has been hidden for privacy. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Pickup Centroid Location",
     "description": "The location of the center of the pickup census tract or the community area if the census tract has been hidden for privacy. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Dropoff Centroid Latitude",
     "description": "The latitude of the center of the dropoff census tract or the community area if the census tract has been hidden for privacy. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Dropoff Centroid Longitude",
     "description": "The longitude of the center of the dropoff census tract or the community area if the census tract has been hidden for privacy. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Dropoff Centroid  Location",
     "description": "The location of the center of the dropoff census tract or the community area if the census tract has been hidden for privacy. This column often will be blank for locations outside Chicago."
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-12-10",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "6dvr-xwnh",
   "title": "Transportation Network Providers - Trips (2025-)",
   "description": "All trips, starting January 2025, reported by Transportation Network Providers (sometimes called rideshare companies) to the City of Chicago as part of routine reporting required by ordinance. For earlier trips, see the link in the Featured Content section below.\n\nCensus Tracts are suppressed in some cases, and times are rounded to the nearest 15 minutes. Fares are rounded to the nearest $2.50 and tips are rounded to the nearest $1.00.\n\nFor a discussion of the approach to privacy in this dataset, please see https://data.cityofchicago.org/stories/s/82d7-i4i2.",
   "url": "https://data.cityofchicago.org/d/6dvr-xwnh",
   "category": "Transportation",
   "tags": [
    "transportation",
    "tnp",
    "transportation network provider",
    "rideshare",
    "trips",
    "2025"
   ],
   "columns": [
    {
     "name": "Trip ID",
     "description": "A unique identifier for the trip."
    },
    {
     "name": "Trip Start Timestamp",
     "description": "When the trip started, rounded to the nearest 15 minutes."
    },
    {
     "name": "Trip End Timestamp",
     "description": "When the trip ended, rounded to the nearest 15 minutes."
    },
    {
     "name": "Trip Seconds",
     "description": "Time of the trip in seconds."
    },
    {
     "name": "Trip Miles",
     "description": "Distance of the trip in miles."
    },
    {
     "name": "Percent Time Chicago",
     "description": "Percent of the trip time that was in Chicago."
    },
    {
     "name": "Percent Distance Chicago",
     "description": "Percent of the trip distance that was in Chicago."
    },
    {
     "name": "Pickup Census Tract",
     "description": "The Census Tract where the trip began.This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Dropoff Census Tract",
     "description": "The Census Tract where the trip ended. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Pickup Community Area",
     "description": "The Community Area where the trip began. This column will be blank for locations outside Chicago."
    },
    {
     "name": "Dropoff Community Area",
     "description": "The Community Area where the trip ended. This column will be blank for locations outside Chicago."
    },
    {
     "name": "Fare",
     "description": "The fare for the trip, rounded to the nearest $2.50."
    },
    {
     "name": "Tip",
     "description": "The tip for the trip, rounded to the nearest $1.00. Cash tips will not be recorded."
    },
    {
     "name": "Additional Charges",
     "description": "The taxes, fees, and any other charges for the trip."
    },
    {
     "name": "Trip Total",
     "description": "Total cost of the trip. This is calculated as the total of the previous columns, including rounding."
    },
    {
     "name": "Shared Trip Authorized",
     "description": "Whether the customer agreed to a shared trip with another customer, regardless of whether the customer was actually matched for a shared trip."
    },
    {
     "name": "Shared Trip Match",
     "description": "Whether the customer was actually matched to a shared trip."
    },
    {
     "name": "Trips Pooled",
     "description": "If customers were matched for a shared trip, how many trips, including this one, were pooled. All customer trips from the time the vehicle was empty until it was empty again contribute to this count, even if some customers were never presen"
    },
    {
     "name": "Pickup Centroid Latitude",
     "description": "The latitude of the center of the pickup census tract or the community area if the census tract has been hidden for privacy. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Pickup Centroid Longitude",
     "description": "The longitude of the center of the pickup census tract or the community area if the census tract has been hidden for privacy. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Pickup Centroid Location",
     "description": "The location of the center of the pickup census tract or the community area if the census tract has been hidden for privacy. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Dropoff Centroid Latitude",
     "description": "The latitude of the center of the dropoff census tract or the community area if the census tract has been hidden for privacy. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Dropoff Centroid Longitude",
     "description": "The longitude of the center of the dropoff census tract or the community area if the census tract has been hidden for privacy. This column often will be blank for locations outside Chicago."
    },
    {
     "name": "Dropoff Centroid Location",
     "description": "The location of the center of the dropoff census tract or the community area if the census tract has been hidden for privacy. This column often will be blank for locations outside Chicago."
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-11-24",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "u5ai-3efk",
   "title": "Street Sweeping Schedule - 2026",
   "description": "Street sweeping schedule by Ward and Ward section number. To find your Ward section, visit https://data.cityofchicago.org/d/nk6s-cie5. For more information about the City's Street Sweeping program, go to https://www.chicago.gov/city/en/depts/streets/provdrs/streets_san/svcs/street_sweeping2026.html.\n\nCorrections are possible during the course of the sweeping season.",
   "url": "https://data.cityofchicago.org/d/u5ai-3efk",
   "category": "Sanitation",
   "tags": [
    "street cleaning",
    "schedule",
    "parking restrictions",
    "2026"
   ],
   "columns": [
    {
     "name": "WARD SECTION (CONCATENATED)",
     "description": "The combination of WARD and SECTION."
    },
    {
     "name": "WARD",
     "description": "The ward."
    },
    {
     "name": "SECTION",
     "description": "The section within the ward."
    },
    {
     "name": "MONTH NAME",
     "description": ""
    },
    {
     "name": "MONTH NUMBER",
     "description": ""
    },
    {
     "name": "DATES",
     "description": "Days in the month when the section will be swept."
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2026-06-08",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "syp8-uezg",
   "title": "Building Footprints",
   "description": "Building footprints in Chicago. Metadata may be viewed and downloaded here. \n\nThis dataset is in a format for spatial datasets that is inherently tabular but allows for a map as a derived view. Please click the indicated link below for such a map. \n\nTo export the data in either tabular or geographic format, please use the Export button on this dataset.",
   "url": "https://data.cityofchicago.org/d/syp8-uezg",
   "category": "Buildings",
   "tags": [
    "gis",
    "geo_layer",
    "buildings"
   ],
   "columns": [
    {
     "name": "the_geom",
     "description": ""
    },
    {
     "name": "BLDG_ID",
     "description": ""
    },
    {
     "name": "CDB_CITY_I",
     "description": ""
    },
    {
     "name": "BLDG_STATU",
     "description": ""
    },
    {
     "name": "F_ADD1",
     "description": ""
    },
    {
     "name": "T_ADD1",
     "description": ""
    },
    {
     "name": "PRE_DIR1",
     "description": ""
    },
    {
     "name": "ST_NAME1",
     "description": ""
    },
    {
     "name": "ST_TYPE1",
     "description": ""
    },
    {
     "name": "UNIT_NAME",
     "description": ""
    },
    {
     "name": "NON_STANDA",
     "description": ""
    },
    {
     "name": "BLDG_NAME1",
     "description": ""
    },
    {
     "name": "BLDG_NAME2",
     "description": ""
    },
    {
     "name": "COMMENTS",
     "description": ""
    },
    {
     "name": "STORIES",
     "description": ""
    },
    {
     "name": "ORIG_BLDG_",
     "description": ""
    },
    {
     "name": "FOOTPRINT_",
     "description": ""
    },
    {
     "name": "CREATE_USE",
     "description": ""
    },
    {
     "name": "BLDG_CREAT",
     "description": ""
    },
    {
     "name": "BLDG_ACTIV",
     "description": ""
    },
    {
     "name": "BLDG_END_D",
     "description": ""
    },
    {
     "name": "DEMOLISHED",
     "description": ""
    },
    {
     "name": "EDIT_DATE",
     "description": ""
    },
    {
     "name": "EDIT_USERI",
     "description": ""
    },
    {
     "name": "EDIT_SOURC",
     "description": ""
    },
    {
     "name": "QC_DATE",
     "description": ""
    },
    {
     "name": "QC_USERID",
     "description": ""
    },
    {
     "name": "QC_SOURCE",
     "description": ""
    },
    {
     "name": "X_COORD",
     "description": ""
    },
    {
     "name": "Y_COORD",
     "description": ""
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2015-08-15",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  },
  {
   "id": "6xmk-qk57",
   "title": "Influenza Surveillance Weekly - Historical",
   "description": "NOTE: This dataset is no longer being updated but is being kept for historical reference. For current data on respiratory illness visits and respiratory laboratory testing data please see Influenza, COVID-19, RSV, and Other Respiratory Virus Laboratory Surveillance and Inpatient, Emergency Department, and Outpatient Visits for Respiratory Illnesses. \n\nThis dataset includes aggregated weekly metrics of the surveillance indicators that the Department of Public Health uses to monitor influenza activity in Chicago. These indicators include:\n\n- Influenza-associated ICU hospitalizations for Chicago residents, which is a reportable condition in Illinois (HOSP_ columns)\n\n- Influenza laboratory data provided by participating sentinel laboratories in Chicago (LAB_ columns)\n\n- Influenza-like illness data for outpatient clinic visits and emergency department visits. (ILI_ columns)\n\nFor more information on ILINET, see https://www.cdc.gov/flu/weekly/overview.htm#anchor_1539281266932.\n\nFor more information on ESSENCE, see https://www.dph.illinois.gov/data-statistics/syndromic-surveillance\n\nAll data are provisional and subject to change. Information is updated as additional details are received. At any given time, this dataset reflects data currently known to CDPH. Numbers in this dataset may differ from other public sources.",
   "url": "https://data.cityofchicago.org/d/6xmk-qk57",
   "category": "Health & Human Services",
   "tags": [
    "flu",
    "health",
    "public health",
    "historical"
   ],
   "columns": [
    {
     "name": "MMWR_WEEK",
     "description": "A weekly counting system within a calendar year standardized by the U.S. Centers for Disease Control"
    },
    {
     "name": "WEEK_START",
     "description": "Beginning date of the the MMWR week"
    },
    {
     "name": "WEEK_END",
     "description": "Ending date of the MMWR week"
    },
    {
     "name": "FLU_RISK_LEVEL",
     "description": "The risk of influenza infection based on current activity among surveillance indicators."
    },
    {
     "name": "INFLUENZA_SEASON",
     "description": "Annually recurring time period of increased influenza activity standardized by the U.S. Centers for Disease Control and Prevention"
    },
    {
     "name": "HOSP_FLU_ICU_WEEKLY",
     "description": "Total number of ICU admissions for influenza"
    },
    {
     "name": "HOSP_FLU_ICU_CUMULATIVE",
     "description": "Cumulative total of ICU admissions for influenza in the flu season, which goes from week 40 of each year to week 20 of the following year"
    },
    {
     "name": "LAB_FLU_TESTED",
     "description": "Total number of specimens tested for influenza as reported by participating laboratories"
    },
    {
     "name": "LAB_FLU_POSITIVE",
     "description": "Total number of specimens that were positive for influenza as reported by participating laboratories"
    },
    {
     "name": "LAB_FLU_PCT_POSITIVE",
     "description": "Percentage of specimens that were positive for influenza as reported by participating laboratories"
    },
    {
     "name": "LAB_TOT_A_POSITIVE",
     "description": "Total number of specimens testing positive for influenza A as reported by participating laboratories"
    },
    {
     "name": "LAB_TOT_B_POSITIVE",
     "description": "Total number of specimens testing positive for influenza B as reported by participating laboratories"
    },
    {
     "name": "LAB_TOT_H1N1_POSITIVE",
     "description": "Total number of positive influenza A specimens that were subtyped as H1N1pdm09 virus strain"
    },
    {
     "name": "LAB_TOT_H3N2_POSITIVE",
     "description": "Total number of positive influenza A specimens that were subtyped as H3N2 virus strain"
    },
    {
     "name": "LAB_TOT_NOTSUBTYPED_POSITIVE",
     "description": "Total number of positive influenza A specimens that were not subtyped"
    },
    {
     "name": "LAB_TOT_TESTED_CUMULATIVE",
     "description": "Cumulative total number of specimens tested for influenza in the flu season, which goes from week 40 of each year to week 20 of the following year"
    },
    {
     "name": "LAB_TOT_POSITIVE_CUMULATIVE",
     "description": "Cumulative total number of specimens that were positive for influenza in the flu season, which goes from week 40 of each year to week 20 of the following year"
    },
    {
     "name": "LAB_PCT_POSITIVE_CUMULATIVE",
     "description": "Cumulative percentage of specimens that were positive for influenza in the flu season, which goes from week 40 of each year to week 20 of the following year"
    },
    {
     "name": "ILI_TOT_ILI_ILINET",
     "description": "Total number of outpatient visits that were due to influenza-like illness as reported by participating clinics enrolled in ILINet"
    },
    {
     "name": "ILI_TOT_SEEN_ILINET",
     "description": "Total number of outpatient visits as reported by participating clinics enrolled in ILINet"
    },
    {
     "name": "ILI_PCT_POSITIVE_ILINET",
     "description": "Percentage of outpatient visits that were due to influenza-like illness as reported by participating clinics enrolled in ILINet"
    },
    {
     "name": "ILI_TOT_ILI_ESSENCE",
     "description": "Total number of emergency department visits that were due to influenza-like illness as reported by participating hospitals enrolled in ESSENCE"
    },
    {
     "name": "ILI_TOT_SEEN_ESSENCE",
     "description": "Total number of emergency department visits as reported by participating hospitals enrolled in ESSENCE"
    },
    {
     "name": "ILI_PCT_POSITIVE_ESSENCE",
     "description": "Percentage of emergency department visits that were due to influenza-like illness as reported by participating hospitals enrolled in ESSENCE"
    },
    {
     "name": "PEDIATRIC_DEATHS",
     "description": "Number of deaths among children less than 18 years of age where influenza was listed as a primary or contributing cause of death."
    },
    {
     "name": "RECORD_ID",
     "description": "A unique identifier for the record."
    }
   ],
   "coverage": null,
   "rowsUpdatedAt": "2024-10-04",
   "publisher": "City of Chicago",
   "licence": "See Terms of Use"
  }
 ]
};
