"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstrap = bootstrap;
const modules_1 = require("./modules");
const connection_1 = require("./DB/connection");
function bootstrap(app, express) {
    (0, connection_1.connectDB)(); //operation buffering
    //parsing for data
    app.use(express.json());
    //auth
    app.use("/auth", modules_1.authRouter);
    //users
    app.use("/users", modules_1.userRouter);
    //posts
    //comments
    //message
    //invalid router
    // 404 handler - catch all unhandled routes
    app.use("/{*dummy}", (req, res, next) => {
        return res.status(404).json({
            message: "indalid url",
            success: false
        });
    });
    // Error handler middleware
    app.use((err, req, res, next) => {
        return res.status(err.statusCode).json({
            message: err.message,
            success: false,
            errorDetails: err.errorDetails
        });
    });
}
