function errorHandler(err,req,res,next){
 if (process.env.NODE_ENV !== "test") {
    console.error(err.stack);
  }

    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success : false,
        message : err.message
    });
}
module.exports = errorHandler
