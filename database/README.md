# Database Documentation

This directory contains database schemas and related files for the Game project.

## Directory Structure

```
database/
├── README.md                          # This file
└── schemas/
    └── intelligence_schema.sql        # Main database schema
```

## Schema Overview

### Intelligence Database Schema

The `intelligence_schema.sql` file contains a comprehensive PostgreSQL schema designed for tracking user experience data through reflective learning journeys. It supports behavioral pattern analysis and automated debrief generation.

#### Key Components:

1. **Core Tables**
   - `users` - User account information
   - `sessions` - Individual user sessions through the experience
   - `slides` - Content structure and slide definitions

2. **Interaction Tables**
   - `slide_views` - Tracks user navigation and viewing patterns
   - `responses` - User answers to reflection prompts
   - `reflection_options` - Available response choices

3. **Behavioral Pattern Tables**
   - `session_patterns` - Aggregated behavioral metrics
   - `neurofeedback_events` - Real-time insights shown to users
   - `detected_tensions` - Behavioral contradictions

4. **Analytics Tables**
   - `debrief_reports` - Final session analysis
   - `signal_types` - Reference data for signal categorization
   - `neurofeedback_templates` - Feedback message templates

5. **Useful Views**
   - `v_session_summary` - Complete session overview with patterns
   - `v_signal_distribution` - Signal analysis by session
   - `v_slide_metrics` - Content effectiveness metrics

## Setup Instructions

### Prerequisites

- PostgreSQL 12+ (required for `gen_random_uuid()` and JSONB features)
- Database client (psql, pgAdmin, or similar)

### Installation

1. **Create the database:**
   ```bash
   createdb game_intelligence
   ```

2. **Run the schema:**
   ```bash
   psql game_intelligence < database/schemas/intelligence_schema.sql
   ```

   Or connect to your database and execute:
   ```sql
   \i database/schemas/intelligence_schema.sql
   ```

3. **Verify installation:**
   ```sql
   -- Check tables were created
   \dt

   -- Check views were created
   \dv

   -- Verify triggers
   SELECT tgname FROM pg_trigger WHERE tgname = 'trg_init_session_patterns';
   ```

### Environment Configuration

Set up your database connection string:

```bash
# .env file
DATABASE_URL=postgresql://username:password@localhost:5432/game_intelligence
```

## Schema Features

### Automatic Triggers

- **Session Pattern Initialization**: Automatically creates a `session_patterns` record when a new session is created

### Performance Optimizations

- Comprehensive indexing on frequently queried columns
- Composite indexes for common query patterns
- GIN indexes on JSONB columns for efficient metadata queries
- Optimized views for common analytics queries

### Data Integrity

- Foreign key constraints with CASCADE delete for data consistency
- Unique constraints on critical fields
- NOT NULL constraints on required fields
- Check constraints via application logic

## Common Operations

### Sample queries are included in the schema file:

- Insert new sessions
- Record slide views and responses
- Update session patterns
- Query user behavioral data
- Analyze signal patterns

See the "SAMPLE QUERIES FOR COMMON OPERATIONS" section in `intelligence_schema.sql` for detailed examples.

## Archetype System

The schema supports user archetype classification including:
- The Defended
- The Ready
- The Analyst
- Other custom archetypes

Archetypes are derived from signal patterns and behavioral metrics tracked throughout each session.

## Signal Types

Signals are categorized into:
- **Resistance** - User showing defensive patterns
- **Openness** - User showing receptive patterns
- **Analytical** - User showing thoughtful/questioning patterns
- **Uncertainty** - User showing hesitation patterns

## Maintenance

### Backup

```bash
pg_dump game_intelligence > backup_$(date +%Y%m%d).sql
```

### Restore

```bash
psql game_intelligence < backup_YYYYMMDD.sql
```

## Future Enhancements

Potential additions to consider:
- Materialized views for heavy analytics
- Partitioning for large-scale data
- Additional triggers for computed fields
- Stored procedures for complex operations
- Time-series optimization for temporal queries

## Support

For questions or issues related to the database schema, please refer to the project documentation or contact the development team.
