import React from "react";

function HomePage() {
  return (
    <div className="py-12">
      {/* header section*/}
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold text-center mb-3">
          <span className="text-yellow-500">Experience</span> Unforgettable
          Events
        </h1>
        <p className="text-xl text-center text-gray-600 max-w-2xl mx-auto">
          Your premier destination for seamless event ticketing and management
        </p>
      </div>
      {/* about us section*/}
      {/* about us section with image cards */}
      <div className="container mx-auto px-4 mt-16">
        <div className="w-24 h-1 bg-yellow-500 mx-auto mb-12"></div>

        <p className="text-lg text-gray-600 text-center max-w-2xl mx-auto mb-12">
          We are dedicated to providing a seamless ticketing experience for
          event organizers and attendees alike. Our platform offers a
          user-friendly interface, secure payment processing, and mobile access
          to tickets.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Card 1 - Our Mission */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
            <div className="h-48 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1531058020387-3be344556be6?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80"
                alt="Our Mission"
                className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-6 border-t-4 border-yellow-500">
              <h3 className="text-xl font-semibold mb-2">Our Mission</h3>
              <p className="text-gray-600">
                To revolutionize event ticketing by making it accessible,
                secure, and effortless for everyone involved in the event
                ecosystem.
              </p>
            </div>
          </div>

          {/* Card 2 - Our Team */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
            <div className="h-48 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80"
                alt="Our Team"
                className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-6 border-t-4 border-yellow-500">
              <h3 className="text-xl font-semibold mb-2">Our Team</h3>
              <p className="text-gray-600">
                A passionate group of industry experts, designers, and
                developers committed to building the best event ticketing
                platform in the market.
              </p>
            </div>
          </div>

          {/* Card 3 - Our Approach */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
            <div className="h-48 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1551818255-e6e10975bc17?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80"
                alt="Our Approach"
                className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-6 border-t-4 border-yellow-500">
              <h3 className="text-xl font-semibold mb-2">Our Approach</h3>
              <p className="text-gray-600">
                We combine cutting-edge technology with user-centered design to
                create an intuitive platform that solves real problems for event
                organizers and attendees.
              </p>
            </div>
          </div>
        </div>

        <p className="text-lg text-gray-600 text-center max-w-2xl mx-auto mt-12">
          Whether you're an event organizer looking to sell tickets or an
          attendee searching for your next adventure, we've got you covered.
          Join us in revolutionizing the way you experience events.
        </p>
      </div>
      {/* card section*/}
      <div className="py-16 bg-gray-50 mt-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-10">
            Seamless Ticket Purchasing Experience at Your Fingertips
          </h2>
          <div className="w-24 h-1 bg-yellow-500 mx-auto mb-12"></div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 border-t-4 border-yellow-500">
              <div className="text-yellow-500 mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-12 w-12 mx-auto"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-center mb-2">
                Quick Booking
              </h3>
              <p className="text-gray-600 text-center">
                Purchase tickets in just a few clicks with our streamlined
                booking process.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 border-t-4 border-yellow-500">
              <div className="text-yellow-500 mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-12 w-12 mx-auto"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-center mb-2">
                Secure Payments
              </h3>
              <p className="text-gray-600 text-center">
                Rest easy with encrypted transactions and secure payment
                processing.
              </p>
            </div>

            {/* Card 3 */}
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 border-t-4 border-yellow-500">
              <div className="text-yellow-500 mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-12 w-12 mx-auto"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-center mb-2">
                Mobile Access
              </h3>
              <p className="text-gray-600 text-center">
                Access your tickets anytime, anywhere on any device with digital
                tickets.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
