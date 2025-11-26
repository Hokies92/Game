# Game

An interactive reflective learning experience that tracks user behavior and generates personalized insights through intelligent pattern analysis.

## Overview

This project implements a generative human intelligence system that guides users through reflective learning journeys, analyzing their behavioral patterns and providing real-time neurofeedback and personalized debriefs.

## Database

The project uses PostgreSQL to store and analyze user interaction data. The database schema supports:

- User session tracking
- Behavioral pattern analysis
- Real-time neurofeedback
- Archetype classification (The Defended, The Ready, The Analyst, etc.)
- Comprehensive analytics and reporting

For detailed database documentation and setup instructions, see [`database/README.md`](database/README.md).

### Quick Start

```bash
# Create the database
createdb game_intelligence

# Run the schema
psql game_intelligence < database/schemas/intelligence_schema.sql
```

## Project Structure

```
Game/
├── README.md                          # This file
└── database/                          # Database schemas and documentation
    ├── README.md                      # Database documentation
    └── schemas/
        └── intelligence_schema.sql    # Main database schema
```

## Features

- **Session Management** - Track user journeys through the experience
- **Behavioral Analysis** - Detect patterns like rushing, lingering, backtracking
- **Signal Detection** - Identify resistance, openness, analytical thinking, and uncertainty
- **Neurofeedback** - Real-time insights based on user behavior
- **Archetype Classification** - Categorize users based on behavioral patterns
- **Comprehensive Analytics** - Views and queries for deep analysis
- **Tension Detection** - Identify contradictions between stated and revealed behavior

## Technology Stack

- **Database**: PostgreSQL 12+
- **Features Used**: UUID generation, JSONB, Triggers, Views, GIN indexes

## Getting Started

1. Ensure PostgreSQL 12+ is installed
2. Follow the database setup instructions in [`database/README.md`](database/README.md)
3. Configure your application to connect to the database
4. Start collecting user interaction data

## License

[Add your license here]

## Contributing

[Add contributing guidelines here]

