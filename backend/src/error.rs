#[derive(Debug)]
pub enum Error {
    Invalid(&'static str),
    NotFound,
    Conflict,
    Pending,
    Unavailable,
    Corrupt,
    ScanLimit,
    Timeout,
    PoolTimeout,
    QueryTimeout,
    LockTimeout,
    RollupPending,
}

pub type Result<T> = std::result::Result<T, Error>;

impl Error {
    pub fn postgres(error: sqlx::Error) -> Self {
        match error {
            sqlx::Error::PoolTimedOut => Self::PoolTimeout,
            sqlx::Error::Database(error) => match error.code().as_deref() {
                Some("57014") => Self::QueryTimeout,
                Some("55P03") => Self::LockTimeout,
                _ => Self::Unavailable,
            },
            _ => Self::Unavailable,
        }
    }

    pub fn cassandra(error: scylla::errors::ExecutionError) -> Self {
        use scylla::errors::{DbError, ExecutionError, RequestAttemptError};
        match error {
            ExecutionError::RequestTimeout(_)
            | ExecutionError::LastAttemptError(RequestAttemptError::DbError(
                DbError::ReadTimeout { .. } | DbError::WriteTimeout { .. },
                _,
            )) => Self::QueryTimeout,
            _ => Self::Unavailable,
        }
    }
}
